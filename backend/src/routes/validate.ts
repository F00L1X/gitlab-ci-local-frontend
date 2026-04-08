import { Router } from 'express';
import { validateCIYaml } from '../services/validation-service.js';
import { createError } from '../middleware/error-handler.js';

const router = Router();

// POST /api/validate — body: { content: string }
router.post('/', async (req, res, next) => {
  try {
    const { content } = req.body as { content?: unknown };
    if (typeof content !== 'string') {
      return next(createError('Missing or invalid "content" field (must be a string)', 400));
    }
    if (content.length > 1024 * 1024) {
      return next(createError('YAML content exceeds 1 MB limit', 400));
    }
    const result = await validateCIYaml(content);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
