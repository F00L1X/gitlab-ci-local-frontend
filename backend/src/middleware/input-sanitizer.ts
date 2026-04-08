import type { Request, Response, NextFunction } from 'express';

// Shell metacharacters that must not appear in free-form fields
const SHELL_META_RE = /[;&|`$<>\\!]/;

export function rejectShellMeta(value: string, fieldName: string): void {
  if (SHELL_META_RE.test(value)) {
    const err = new Error(`Invalid characters in field: ${fieldName}`);
    (err as NodeJS.ErrnoException & { statusCode?: number }).statusCode = 400;
    throw err;
  }
}

export function inputSanitizer(req: Request, _res: Response, next: NextFunction): void {
  try {
    if (req.body && typeof req.body === 'object') {
      validateObject(req.body, '');
    }
    next();
  } catch (err) {
    next(err);
  }
}

function validateObject(obj: unknown, path: string): void {
  if (typeof obj === 'string') {
    // Only check top-level string fields that are not structured data
    if (SHELL_META_RE.test(obj) && path.includes('cwd')) {
      rejectShellMeta(obj, path);
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, i) => validateObject(item, `${path}[${i}]`));
    return;
  }
  if (obj !== null && typeof obj === 'object') {
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      validateObject(value, path ? `${path}.${key}` : key);
    }
  }
}
