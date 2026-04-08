import fs from 'fs/promises';
import path from 'path';
import { validateVariableKey } from '../utils/sanitize.js';

const TMP_BASE = '/tmp/gcl-vars';

export interface VariableInput {
  key: string;
  value: string;
  type: 'env_var' | 'file';
  masked: boolean;
  protected: boolean;
}

/**
 * Processes variables for a run.
 * File-type variables are written to /tmp/gcl-vars/{runId}/{key}.
 * Returns a Map of key -> value (env_var) or key -> file path (file).
 */
export async function prepareVariables(
  runId: string,
  variables: VariableInput[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();

  for (const v of variables) {
    validateVariableKey(v.key);

    if (v.type === 'file') {
      const dir = path.join(TMP_BASE, runId);
      await fs.mkdir(dir, { recursive: true });
      const filePath = path.join(dir, v.key);
      await fs.writeFile(filePath, v.value, { mode: 0o600 });
      result.set(v.key, filePath);
    } else {
      result.set(v.key, v.value);
    }
  }

  return result;
}

/**
 * Cleans up temp files created for a run.
 */
export async function cleanupVariables(runId: string): Promise<void> {
  const dir = path.join(TMP_BASE, runId);
  try {
    await fs.rm(dir, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup
  }
}
