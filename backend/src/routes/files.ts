import { Router } from 'express';
import { listYamlFiles, readProjectFile } from '../services/file-service.js';
import { createError } from '../middleware/error-handler.js';

const router = Router();

// GET /api/files?cwd=/project
router.get('/', async (req, res, next) => {
  try {
    const cwd = typeof req.query['cwd'] === 'string' ? req.query['cwd'] : undefined;
    const files = await listYamlFiles(cwd);
    res.json({ files });
  } catch (err) {
    next(err);
  }
});


// GET /api/files/:path  (path is URL-encoded)
router.get('/read', async (req, res, next) => {
  try {
    const filePath = typeof req.query['path'] === 'string' ? req.query['path'] : '';
    if (!filePath) {
      return next(createError('Missing file path', 400));
    }
    const content = await readProjectFile(filePath);
    res.json({ content });
  } catch (err) {
    next(err);
  }
});

export default router;
