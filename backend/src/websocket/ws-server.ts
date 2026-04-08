import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import { config } from '../config.js';
import { parseClientMessage } from './message-types.js';
import type { WSServerMessage } from './message-types.js';

// subscriptions: runId -> Set of WebSocket clients
const subscriptions = new Map<string, Set<WebSocket>>();
// clientSubs: client -> Set of runIds
const clientSubs = new WeakMap<WebSocket, Set<string>>();

let wss: WebSocketServer | null = null;
let connectionCount = 0;

export function initWebSocketServer(httpServer: Server): WebSocketServer {
  wss = new WebSocketServer({
    server: httpServer,
    maxPayload: config.maxMessageSize,
  });

  wss.on('connection', (ws) => {
    if (connectionCount >= config.maxConnections) {
      ws.close(1008, 'Too many connections');
      return;
    }
    connectionCount++;
    clientSubs.set(ws, new Set());

    ws.on('message', (data) => {
      const raw = data.toString();
      const msg = parseClientMessage(raw);
      if (!msg) return;

      const subs = clientSubs.get(ws);
      if (!subs) return;

      if (msg.type === 'subscribe') {
        subs.add(msg.runId);
        if (!subscriptions.has(msg.runId)) {
          subscriptions.set(msg.runId, new Set());
        }
        subscriptions.get(msg.runId)!.add(ws);
      } else if (msg.type === 'unsubscribe') {
        subs.delete(msg.runId);
        subscriptions.get(msg.runId)?.delete(ws);
      }
    });

    ws.on('close', () => {
      connectionCount--;
      const subs = clientSubs.get(ws);
      if (subs) {
        for (const runId of subs) {
          subscriptions.get(runId)?.delete(ws);
        }
      }
    });

    ws.on('error', (err) => {
      console.error('[ws] client error:', err.message);
    });
  });

  return wss;
}

export function broadcastToRun(runId: string, msg: WSServerMessage): void {
  const clients = subscriptions.get(runId);
  if (!clients || clients.size === 0) return;
  const payload = JSON.stringify(msg);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

export function cleanupRunSubscriptions(runId: string): void {
  subscriptions.delete(runId);
}
