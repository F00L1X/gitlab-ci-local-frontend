import path from 'path';
import { config } from '../config.js';

/**
 * Validates that a user-supplied path stays within PROJECT_DIR.
 * Returns the resolved absolute path if safe, throws otherwise.
 */
export function safePath(userPath: string): string {
  const resolved = path.resolve(config.projectsDir, userPath);
  if (!resolved.startsWith(config.projectsDir + path.sep) && resolved !== config.projectsDir) {
    const err = new Error(`Path traversal detected: ${userPath}`);
    (err as NodeJS.ErrnoException & { statusCode?: number }).statusCode = 400;
    throw err;
  }
  return resolved;
}

/** Variable keys must be shell-safe identifiers */
export function validateVariableKey(key: string): void {
  if (!/^\w+$/.test(key)) {
    const err = new Error(`Invalid variable key: ${key}`);
    (err as NodeJS.ErrnoException & { statusCode?: number }).statusCode = 400;
    throw err;
  }
}
