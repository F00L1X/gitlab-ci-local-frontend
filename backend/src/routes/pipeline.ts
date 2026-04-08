import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import { buildCliArgs } from '../utils/cli-args-builder.js';
import type { PipelineRunRequest } from '../utils/cli-args-builder.js';
import { spawnCli } from '../services/cli-runner.js';
import { registerRun, stopRun } from '../services/process-manager.js';
import { prepareVariables } from '../services/variable-service.js';
import { attachOutputStreamer } from '../websocket/output-streamer.js';
import { safePath } from '../utils/sanitize.js';
import { createError } from '../middleware/error-handler.js';
import { config } from '../config.js';
import { buildPipelineGraph } from '../services/graph-service.js';
import { resolveIncludes } from '../services/include-resolver.js';
import { prepopulateIncludeCache } from '../services/include-rewriter.js';
import yaml from 'js-yaml';

const router = Router();

// POST /api/pipeline/run
router.post('/run', async (req, res, next) => {
  try {
    const body = req.body as PipelineRunRequest;

    if (!body.file || typeof body.file !== 'string') {
      return next(createError('Missing required field: file', 400));
    }
    if (!body.options || typeof body.options !== 'object') {
      return next(createError('Missing required field: options', 400));
    }

    // cwd from frontend is project-relative (e.g. "rxp-logger") — resolve to full path
    const cwd = body.cwd && body.cwd !== '.' ? safePath(body.cwd) : config.projectsDir;
    const runId = uuidv4();

    // Pre-populate include cache: copy local templates into .gitlab-ci-local/includes/
    // so the CLI finds them without needing SSH/HTTPS access to GitLab
    if (body.options.rewriteProjectIncludes !== false) {
      const ciFilePath = path.join(cwd, body.file);
      try {
        const originalContent = await fs.readFile(ciFilePath, 'utf8');
        await prepopulateIncludeCache(originalContent, cwd, { enabled: true });
      } catch (err) {
        console.error('[include-cache] Failed to prepopulate:', err);
      }
    }

    const resolvedVars = await prepareVariables(runId, body.variables ?? []);
    const args = buildCliArgs(body, resolvedVars);
    const child = spawnCli({ cwd, args });

    registerRun(runId, child);
    attachOutputStreamer(runId, child);

    res.status(202).json({ runId });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/pipeline/stop/:runId
router.delete('/stop/:runId', async (req, res, next) => {
  try {
    const { runId } = req.params;
    if (!runId) return next(createError('Missing runId', 400));
    await stopRun(runId);
    res.json({ stopped: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/pipeline/validate?file=.gitlab-ci.yml&cwd=/project
// (delegates to jobs router — kept here for API symmetry per spec)
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

router.get('/validate', async (req, res, next) => {
  try {
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '.gitlab-ci.yml';
    const cwd = typeof req.query['cwd'] === 'string' ? req.query['cwd'] : config.projectDir;
    const resolvedCwd = safePath(cwd);

    try {
      await execFileAsync(config.cliPath, ['--file', file, '--validate-dependency-chain'], {
        cwd: resolvedCwd,
      });
      res.json({ valid: true });
    } catch (execErr) {
      const e = execErr as { stderr?: string; message?: string };
      res.json({ valid: false, errors: e.stderr ?? e.message ?? 'Validation failed' });
    }
  } catch (err) {
    next(err);
  }
});

// POST /api/pipeline/graph
router.post('/graph', (req, res, next) => {
  try {
    const { content } = req.body as { content?: unknown };
    if (typeof content !== 'string') {
      return next(createError('Missing required field: content', 400));
    }
    const graph = buildPipelineGraph(content);
    res.json(graph);
  } catch (err) {
    next(err);
  }
});

// POST /api/pipeline/expand
router.post('/expand', async (req, res, next) => {
  try {
    const { content, cwd } = req.body as { content?: unknown; cwd?: unknown };
    if (typeof content !== 'string') {
      return next(createError('Missing required field: content', 400));
    }
    const resolvedCwd = typeof cwd === 'string' ? safePath(cwd) : config.projectDir;
    const expanded = await resolveIncludes(content, resolvedCwd);
    res.json({ expanded });
  } catch (err) {
    next(err);
  }
});

// POST /api/pipeline/dry-run
router.post('/dry-run', (req, res, next) => {
  try {
    const { content } = req.body as { content?: unknown };
    if (typeof content !== 'string') {
      return next(createError('Missing required field: content', 400));
    }

    let doc: unknown;
    try {
      doc = yaml.load(content, { schema: yaml.DEFAULT_SCHEMA });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return next(createError(`YAML parse error: ${msg}`, 400));
    }

    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
      return next(createError('CI YAML must be a mapping', 400));
    }

    const RESERVED = new Set([
      'stages', 'variables', 'cache', 'default', 'include',
      'workflow', 'image', 'services', 'before_script', 'after_script',
    ]);

    type RawDoc = Record<string, unknown>;
    type RawJob = {
      stage?: string;
      image?: string | { name: string };
      when?: string;
      needs?: Array<string | { job: string }>;
      variables?: Record<string, string>;
      script?: string[];
    };

    const raw = doc as RawDoc;
    const globalVars: Record<string, string> = {};
    if (raw['variables'] && typeof raw['variables'] === 'object' && !Array.isArray(raw['variables'])) {
      for (const [k, v] of Object.entries(raw['variables'] as Record<string, unknown>)) {
        globalVars[k] = String(v ?? '');
      }
    }

    const jobs: Array<{
      name: string;
      stage: string;
      image: string | null;
      when: string;
      needs: string[];
      variables: Record<string, string>;
    }> = [];

    for (const [name, jobRaw] of Object.entries(raw)) {
      if (RESERVED.has(name)) continue;
      if (!jobRaw || typeof jobRaw !== 'object' || Array.isArray(jobRaw)) continue;
      const job = jobRaw as RawJob;

      const image =
        typeof job.image === 'string'
          ? job.image
          : job.image && typeof job.image === 'object' && 'name' in job.image
            ? job.image.name
            : null;

      const needsNames: string[] = [];
      if (Array.isArray(job.needs)) {
        for (const n of job.needs) {
          const dep = typeof n === 'string' ? n : (n as { job: string }).job;
          if (dep) needsNames.push(dep);
        }
      }

      const jobVars: Record<string, string> = { ...globalVars };
      if (job.variables && typeof job.variables === 'object') {
        for (const [k, v] of Object.entries(job.variables)) {
          jobVars[k] = String(v ?? '');
        }
      }

      jobs.push({
        name,
        stage: job.stage ?? 'test',
        image,
        when: job.when ?? 'on_success',
        needs: needsNames,
        variables: jobVars,
      });
    }

    res.json({ jobs, variables: globalVars });
  } catch (err) {
    next(err);
  }
});

export default router;
