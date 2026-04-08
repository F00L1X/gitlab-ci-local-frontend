import { Router } from 'express';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { config } from '../config.js';
import { safePath } from '../utils/sanitize.js';
import { createError } from '../middleware/error-handler.js';

const execFileAsync = promisify(execFile);
const router = Router();

// GET /api/jobs/list?format=json&all=false&file=.gitlab-ci.yml&cwd=/project
router.get('/list', async (req, res, next) => {
  try {
    const format = typeof req.query['format'] === 'string' ? req.query['format'] : 'json';
    const all = req.query['all'] === 'true';
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '.gitlab-ci.yml';
    const cwd = typeof req.query['cwd'] === 'string' ? req.query['cwd'] : config.projectDir;
    const resolvedCwd = safePath(cwd);

    const args: string[] = ['--file', file];
    if (format === 'json') {
      args.push(all ? '--list-all' : '--list-json');
    } else if (format === 'csv') {
      args.push(all ? '--list-csv-all' : '--list-csv');
    } else {
      args.push('--list');
    }

    const { stdout, stderr } = await execFileAsync(config.cliPath, args, { cwd: resolvedCwd });
    res.json({ output: stdout, stderr: stderr || undefined });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/preview?file=.gitlab-ci.yml&cwd=/project
router.get('/preview', async (req, res, next) => {
  try {
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '.gitlab-ci.yml';
    const cwd = typeof req.query['cwd'] === 'string' ? req.query['cwd'] : config.projectDir;
    const resolvedCwd = safePath(cwd);

    const { stdout, stderr } = await execFileAsync(config.cliPath, ['--file', file, '--preview'], {
      cwd: resolvedCwd,
    });
    res.json({ output: stdout, stderr: stderr || undefined });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/validate?file=.gitlab-ci.yml&cwd=/project
router.get('/validate', async (req, res, next) => {
  try {
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '.gitlab-ci.yml';
    const cwd = typeof req.query['cwd'] === 'string' ? req.query['cwd'] : config.projectDir;
    if (!file) return next(createError('Missing file', 400));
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

export default router;
