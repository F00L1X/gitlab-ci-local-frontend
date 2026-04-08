import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

vi.mock('../config.js', () => ({
  config: {
    port: 3001,
    dockerHost: '',
    projectDir: '/project',
    frontendOrigin: 'http://localhost:5173',
    cliPath: 'gitlab-ci-local',
    maxConnections: 5,
    maxMessageSize: 1048576,
    sigkillTimeoutMs: 10000,
  },
}));

import { prepareVariables, cleanupVariables } from '../services/variable-service.js';

const TMP_BASE = '/tmp/gcl-vars';
const IS_WINDOWS = os.platform() === 'win32';

describe('prepareVariables', () => {
  const runId = 'test-run-' + Date.now();

  afterEach(async () => {
    await cleanupVariables(runId);
  });

  it('handles empty variables list', async () => {
    const result = await prepareVariables(runId, []);
    expect(result.size).toBe(0);
  });

  it('maps env_var variables directly', async () => {
    const result = await prepareVariables(runId, [
      { key: 'MY_VAR', value: 'hello', type: 'env_var', masked: false, protected: false },
    ]);
    expect(result.get('MY_VAR')).toBe('hello');
  });

  it('writes file-type variables to temp file', async () => {
    const result = await prepareVariables(runId, [
      { key: 'MY_CERT', value: '-----BEGIN CERTIFICATE-----\n...', type: 'file', masked: true, protected: false },
    ]);

    const expectedPath = path.join(TMP_BASE, runId, 'MY_CERT');
    expect(result.get('MY_CERT')).toBe(expectedPath);

    const content = await fs.readFile(expectedPath, 'utf8');
    expect(content).toBe('-----BEGIN CERTIFICATE-----\n...');
  });

  it('creates temp file with restricted permissions (0o600)', async () => {
    // Windows does not support Unix file permissions — skip this assertion on Windows
    if (IS_WINDOWS) return;

    await prepareVariables(runId, [
      { key: 'SECRET', value: 'topsecret', type: 'file', masked: true, protected: true },
    ]);

    const filePath = path.join(TMP_BASE, runId, 'SECRET');
    const stat = await fs.stat(filePath);
    expect(stat.mode & 0o777).toBe(0o600);
  });

  it('handles multiple variables of mixed types', async () => {
    const result = await prepareVariables(runId, [
      { key: 'ENV_VAR', value: 'value1', type: 'env_var', masked: false, protected: false },
      { key: 'FILE_VAR', value: 'file-content', type: 'file', masked: true, protected: false },
    ]);

    expect(result.get('ENV_VAR')).toBe('value1');
    expect(result.get('FILE_VAR')).toContain(path.join(TMP_BASE, runId));
  });

  it('throws on invalid variable key', async () => {
    await expect(
      prepareVariables(runId, [
        { key: 'bad-key!', value: 'val', type: 'env_var', masked: false, protected: false },
      ]),
    ).rejects.toThrow('Invalid variable key');
  });
});

describe('cleanupVariables', () => {
  it('removes temp directory', async () => {
    const cleanRunId = 'cleanup-test-' + Date.now();
    await prepareVariables(cleanRunId, [
      { key: 'TEMP', value: 'data', type: 'file', masked: false, protected: false },
    ]);

    const dir = path.join(TMP_BASE, cleanRunId);
    await cleanupVariables(cleanRunId);

    await expect(fs.access(dir)).rejects.toThrow();
  });

  it('does not throw if directory does not exist', async () => {
    await expect(cleanupVariables('nonexistent-run')).resolves.not.toThrow();
  });
});
