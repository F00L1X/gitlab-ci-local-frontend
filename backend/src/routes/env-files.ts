import { Router } from 'express';
import { listEnvFiles } from '../services/env-service.js';

const router = Router();

// GET /api/env-files
router.get('/', async (_req, res, next) => {
  try {
    const files = await listEnvFiles();
    res.json({ files });
  } catch (err) {
    next(err);
  }
});

export default router;
