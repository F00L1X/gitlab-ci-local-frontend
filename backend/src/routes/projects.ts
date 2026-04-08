import { Router } from 'express';
import { listProjects } from '../services/project-service.js';

const router = Router();

// GET /api/projects
router.get('/', async (_req, res, next) => {
  try {
    const result = await listProjects();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
