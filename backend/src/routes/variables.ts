import { Router } from 'express';
import yaml from 'js-yaml';
import { readProjectFile } from '../services/file-service.js';
import { createError } from '../middleware/error-handler.js';

const router = Router();

interface CIVariables {
  global: Array<{ key: string; value: string }>;
  jobs: Record<string, Array<{ key: string; value: string }>>;
}

function extractVariables(doc: Record<string, unknown>): CIVariables {
  const result: CIVariables = { global: [], jobs: {} };

  const RESERVED_KEYS = new Set([
    'stages', 'variables', 'cache', 'default', 'include', 'workflow',
    'image', 'services', 'before_script', 'after_script',
  ]);

  // Global variables
  if (doc['variables'] && typeof doc['variables'] === 'object' && !Array.isArray(doc['variables'])) {
    for (const [key, val] of Object.entries(doc['variables'] as Record<string, unknown>)) {
      const value = typeof val === 'string' ? val : typeof val === 'object' && val !== null && 'value' in val ? String((val as Record<string, unknown>)['value'] ?? '') : String(val ?? '');
      result.global.push({ key, value });
    }
  }

  // Per-job variables
  for (const [jobName, jobDef] of Object.entries(doc)) {
    if (RESERVED_KEYS.has(jobName)) continue;
    if (!jobDef || typeof jobDef !== 'object' || Array.isArray(jobDef)) continue;
    const job = jobDef as Record<string, unknown>;
    if (job['variables'] && typeof job['variables'] === 'object' && !Array.isArray(job['variables'])) {
      const jobVars: Array<{ key: string; value: string }> = [];
      for (const [key, val] of Object.entries(job['variables'] as Record<string, unknown>)) {
        const value = typeof val === 'string' ? val : typeof val === 'object' && val !== null && 'value' in val ? String((val as Record<string, unknown>)['value'] ?? '') : String(val ?? '');
        jobVars.push({ key, value });
      }
      if (jobVars.length > 0) {
        result.jobs[jobName] = jobVars;
      }
    }
  }

  return result;
}

// GET /api/variables/from-yml?file=.gitlab-ci.yml
router.get('/from-yml', async (req, res, next) => {
  try {
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '';
    if (!file) return next(createError('Missing file query parameter', 400));

    const content = await readProjectFile(file);
    let doc: unknown;
    try {
      doc = yaml.load(content);
    } catch (e) {
      return next(createError(`YAML parse error: ${e instanceof Error ? e.message : String(e)}`, 400));
    }

    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
      return next(createError('CI YAML must be a mapping', 400));
    }

    const variables = extractVariables(doc as Record<string, unknown>);
    res.json(variables);
  } catch (err) {
    next(err);
  }
});

export default router;
