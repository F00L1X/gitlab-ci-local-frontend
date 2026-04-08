import type { ChildProcess } from 'child_process';
import { execSync } from 'child_process';
import { config } from '../config.js';

interface RunEntry {
  process: ChildProcess;
  startedAt: number;
}

const runs = new Map<string, RunEntry>();

export function registerRun(runId: string, child: ChildProcess): void {
  runs.set(runId, { process: child, startedAt: Date.now() });
  child.on('exit', () => runs.delete(runId));
}

export function getProcess(runId: string): ChildProcess | undefined {
  return runs.get(runId)?.process;
}

export function listRunIds(): string[] {
  return Array.from(runs.keys());
}

/**
 * Sends SIGTERM, waits sigkillTimeoutMs, then SIGKILL if still alive.
 */
export async function stopRun(runId: string): Promise<void> {
  const entry = runs.get(runId);
  if (!entry) return;

  const { process: child } = entry;

  return new Promise<void>((resolve) => {
    if (child.exitCode !== null || child.killed) {
      runs.delete(runId);
      resolve();
      return;
    }

    child.kill('SIGTERM');

    const killTimer = setTimeout(() => {
      if (child.exitCode === null && !child.killed) {
        child.kill('SIGKILL');
      }
    }, config.sigkillTimeoutMs);

    child.once('exit', () => {
      clearTimeout(killTimer);
      runs.delete(runId);
      resolve();
    });
  });
}

/**
 * Scans for orphaned gitlab-ci-local processes from a previous server run and kills them.
 * Called once on startup.
 */
export function cleanupOrphanProcesses(): void {
  try {
    // pgrep is available in Linux/macOS (Docker container context)
    const output = execSync('pgrep -f gitlab-ci-local 2>/dev/null || true', { encoding: 'utf8' });
    const pids = output.trim().split('\n').filter(Boolean);
    for (const pid of pids) {
      const pidNum = parseInt(pid, 10);
      if (!isNaN(pidNum) && pidNum !== process.pid) {
        try {
          process.kill(pidNum, 'SIGTERM');
          console.log(`[process-manager] Killed orphan PID ${pidNum}`);
        } catch {
          // Already dead
        }
      }
    }
  } catch {
    // pgrep not available — skip orphan cleanup
  }
}
