import { describe, it, expect, vi } from 'vitest';
import path from 'path';

// Plain string literal in mock factory — no imports needed, works with ESM hoisting.
// On Windows, path.sep is '\' so we use path.join to normalise the expected values in tests.
const MOCK_PROJECT_DIR = 'C:\\tmp\\gcl-test-project';

vi.mock('../config.js', () => ({
  config: {
    projectDir: 'C:\\tmp\\gcl-test-project',
    port: 3001,
    dockerHost: '',
    frontendOrigin: 'http://localhost:5173',
    cliPath: 'gitlab-ci-local',
    maxConnections: 5,
    maxMessageSize: 1048576,
    sigkillTimeoutMs: 10000,
  },
}));

import { safePath, validateVariableKey } from '../utils/sanitize.js';

describe('safePath', () => {
  it('allows paths within projectDir', () => {
    const result = safePath('subdir/file.yml');
    expect(result).toBe(path.join(MOCK_PROJECT_DIR, 'subdir', 'file.yml'));
  });

  it('allows projectDir itself', () => {
    const result = safePath('.');
    expect(result).toBe(MOCK_PROJECT_DIR);
  });

  it('rejects path traversal with ..', () => {
    expect(() => safePath('../etc/passwd')).toThrow('Path traversal detected');
  });

  it('rejects path that escapes projectDir', () => {
    expect(() => safePath('../../other')).toThrow('Path traversal detected');
  });

  it('rejects deeply nested traversal', () => {
    expect(() => safePath('a/../../etc/shadow')).toThrow('Path traversal detected');
  });
});

describe('validateVariableKey', () => {
  it('accepts simple alphanumeric keys', () => {
    expect(() => validateVariableKey('MY_VAR')).not.toThrow();
    expect(() => validateVariableKey('VAR123')).not.toThrow();
    expect(() => validateVariableKey('_PRIVATE')).not.toThrow();
  });

  it('rejects keys with hyphens', () => {
    expect(() => validateVariableKey('my-var')).toThrow('Invalid variable key');
  });

  it('rejects keys with spaces', () => {
    expect(() => validateVariableKey('MY VAR')).toThrow('Invalid variable key');
  });

  it('rejects shell metacharacters', () => {
    expect(() => validateVariableKey('VAR;rm -rf /')).toThrow('Invalid variable key');
    expect(() => validateVariableKey('VAR$(whoami)')).toThrow('Invalid variable key');
    expect(() => validateVariableKey('VAR`id`')).toThrow('Invalid variable key');
  });

  it('rejects empty key', () => {
    expect(() => validateVariableKey('')).toThrow('Invalid variable key');
  });
});
