import path from 'path';
import { Router } from 'express';
import { createError } from '../middleware/error-handler.js';

const router = Router();

const REGISTRY_URL = process.env['REGISTRY_URL'] ?? 'http://registry:5000';

async function registryFetch(path: string, options?: RequestInit): Promise<Response> {
  const url = `${REGISTRY_URL}/v2${path}`;
  const res = await fetch(url, options);
  return res;
}

// GET /api/registry/catalog
router.get('/catalog', async (_req, res, next) => {
  try {
    const upstream = await registryFetch('/_catalog');
    if (!upstream.ok) {
      return next(createError(`Registry error: ${upstream.status}`, upstream.status));
    }
    const data = await upstream.json();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/registry/tags?repo=name
router.get('/tags', async (req, res, next) => {
  try {
    const repo = typeof req.query['repo'] === 'string' ? req.query['repo'] : '';
    if (!repo) return next(createError('Missing repo query parameter', 400));
    const upstream = await registryFetch(`/${repo}/tags/list`);
    if (!upstream.ok) {
      return next(createError(`Registry error: ${upstream.status}`, upstream.status));
    }
    const data = await upstream.json();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/registry/suggest?file=.gitlab-ci.yml
router.get('/suggest', async (req, res, next) => {
  try {
    const file = typeof req.query['file'] === 'string' ? req.query['file'] : '';
    let hasDockerJobs = false;

    if (file) {
      try {
        const { readProjectFile } = await import('../services/file-service.js');
        const content = await readProjectFile(file);
        const dockerRe = /docker\s+(build|push|pull|tag|login)/i;
        hasDockerJobs = dockerRe.test(content);
      } catch {
        // File unreadable — still return suggestions shape
      }
    }

    const projectName = process.env['PROJECT_DIR']
      ? path.basename(process.env['PROJECT_DIR'])
      : 'project';

    res.json({
      hasDockerJobs,
      suggestedVars: [
        { key: 'CI_REGISTRY', value: 'localhost:5000' },
        { key: 'CI_REGISTRY_IMAGE', value: `localhost:5000/${projectName}` },
        { key: 'DOCKER_HOST', value: 'tcp://dind:2376' },
      ],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/registry/image?repo=name&tag=latest
router.delete('/image', async (req, res, next) => {
  try {
    const repo = typeof req.query['repo'] === 'string' ? req.query['repo'] : '';
    const tag = typeof req.query['tag'] === 'string' ? req.query['tag'] : '';

    if (!repo || !tag) {
      return next(createError('Missing repo or tag query parameters', 400));
    }

    // First, resolve manifest digest
    const manifestRes = await registryFetch(`/${repo}/manifests/${tag}`, {
      headers: { Accept: 'application/vnd.docker.distribution.manifest.v2+json' },
    });
    if (!manifestRes.ok) {
      return next(createError(`Could not fetch manifest: ${manifestRes.status}`, manifestRes.status));
    }
    const digest = manifestRes.headers.get('Docker-Content-Digest');
    if (!digest) {
      return next(createError('Registry did not return Content-Digest header', 502));
    }

    const deleteRes = await registryFetch(`/${repo}/manifests/${digest}`, { method: 'DELETE' });
    if (!deleteRes.ok && deleteRes.status !== 202) {
      return next(createError(`Delete failed: ${deleteRes.status}`, deleteRes.status));
    }

    res.json({ deleted: true, repo, tag, digest });
  } catch (err) {
    next(err);
  }
});

export default router;
