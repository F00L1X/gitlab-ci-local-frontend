import { Router } from 'express';
import { getTemplateCatalog, getTemplate } from '../services/template-service.js';
import { createError } from '../middleware/error-handler.js';

const router = Router();

// GET /api/templates — full catalog
router.get('/', async (_req, res, next) => {
  try {
    const catalog = await getTemplateCatalog();
    res.json(catalog);
  } catch (err) {
    next(err);
  }
});

// GET /api/templates/by-key?key=... — single template (supports keys with slashes/colons)
router.get('/by-key', async (req, res, next) => {
  try {
    const key = typeof req.query['key'] === 'string' ? req.query['key'] : '';
    if (!key) {
      return next(createError('Missing key query parameter', 400));
    }
    const template = await getTemplate(key);
    if (!template) {
      return next(createError(`Template "${key}" not found`, 404));
    }
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// POST /api/templates/refresh — force re-fetch
router.post('/refresh', async (_req, res, next) => {
  try {
    const catalog = await getTemplateCatalog(true);
    const count = catalog.categories.reduce((n, c) => n + c.templates.length, 0);
    res.json({ message: 'Templates refreshed', count });
  } catch (err) {
    next(err);
  }
});

export default router;
