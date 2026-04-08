import type { ChildProcess } from 'child_process';
import { broadcastToRun, cleanupRunSubscriptions } from './ws-server.js';
import { cleanupVariables } from '../services/variable-service.js';

/**
 * Attaches stdout/stderr listeners to a child process and streams output
 * to all WebSocket clients subscribed to the given runId.
 * Sends a pipeline-status message on process exit.
 */
export function attachOutputStreamer(runId: string, child: ChildProcess): void {
  const startedAt = Date.now();

  // Broadcast running status immediately
  broadcastToRun(runId, {
    type: 'pipeline-status',
    runId,
    status: 'running',
    duration: 0,
  });

  child.stdout?.on('data', (chunk: Buffer) => {
    broadcastToRun(runId, {
      type: 'output',
      runId,
      stream: 'stdout',
      data: chunk.toString('utf8'),
      timestamp: Date.now(),
    });
  });

  child.stderr?.on('data', (chunk: Buffer) => {
    broadcastToRun(runId, {
      type: 'output',
      runId,
      stream: 'stderr',
      data: chunk.toString('utf8'),
      timestamp: Date.now(),
    });
  });

  child.on('error', (err) => {
    broadcastToRun(runId, {
      type: 'error',
      runId,
      message: err.message,
    });
  });

  child.on('exit', (code) => {
    const duration = Date.now() - startedAt;
    const status = code === 0 ? 'success' : 'failed';
    broadcastToRun(runId, {
      type: 'pipeline-status',
      runId,
      status,
      duration,
    });
    cleanupRunSubscriptions(runId);
    // Best-effort cleanup of temp variable files
    cleanupVariables(runId).catch(() => undefined);
  });
}
