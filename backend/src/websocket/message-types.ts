export type WSServerMessage =
  | { type: 'output'; runId: string; stream: 'stdout' | 'stderr'; data: string; timestamp: number }
  | { type: 'pipeline-status'; runId: string; status: 'running' | 'success' | 'failed'; duration: number }
  | { type: 'error'; runId: string; message: string };

export type WSClientMessage =
  | { type: 'subscribe'; runId: string }
  | { type: 'unsubscribe'; runId: string };

export function parseClientMessage(raw: string): WSClientMessage | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const msg = parsed as Record<string, unknown>;
  if (msg['type'] !== 'subscribe' && msg['type'] !== 'unsubscribe') return null;
  if (typeof msg['runId'] !== 'string' || !msg['runId']) return null;
  return { type: msg['type'] as 'subscribe' | 'unsubscribe', runId: msg['runId'] };
}
