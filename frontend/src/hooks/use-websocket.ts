import { useEffect, useRef, useCallback, useState } from 'react';
import { WS_URL } from '../lib/constants';
import type { WSServerMessage } from '../types/websocket';

export type WsConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface UseWebSocketOptions {
  onMessage: (msg: WSServerMessage) => void;
  onStatusChange?: (status: WsConnectionStatus) => void;
}

const BACKOFF_DELAYS = [1000, 2000, 4000, 8000, 16000];
const MAX_RETRIES = 10;

export function useWebSocket({ onMessage, onStatusChange }: UseWebSocketOptions) {
  const [connectionStatus, setConnectionStatus] = useState<WsConnectionStatus>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const retriesRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRunIdsRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);
  const onMessageRef = useRef(onMessage);
  const onStatusChangeRef = useRef(onStatusChange);

  onMessageRef.current = onMessage;
  onStatusChangeRef.current = onStatusChange;

  const updateStatus = useCallback((status: WsConnectionStatus) => {
    setConnectionStatus(status);
    onStatusChangeRef.current?.(status);
  }, []);

  const subscribe = useCallback((runId: string) => {
    activeRunIdsRef.current.add(runId);
    wsRef.current?.send(JSON.stringify({ type: 'subscribe', runId }));
  }, []);

  const unsubscribe = useCallback((runId: string) => {
    activeRunIdsRef.current.delete(runId);
    wsRef.current?.send(JSON.stringify({ type: 'unsubscribe', runId }));
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    updateStatus(retriesRef.current === 0 ? 'connecting' : 'reconnecting');

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return; }
      retriesRef.current = 0;
      updateStatus('connected');
      // Re-subscribe to active run IDs
      for (const runId of activeRunIdsRef.current) {
        ws.send(JSON.stringify({ type: 'subscribe', runId }));
      }
    };

    ws.onmessage = (event: MessageEvent) => {
      if (!mountedRef.current) return;
      try {
        const msg = JSON.parse(event.data as string) as WSServerMessage;
        onMessageRef.current(msg);
      } catch {
        // Ignore non-JSON messages
      }
    };

    ws.onerror = () => {
      // onclose will fire after onerror, handle reconnect there
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      updateStatus('disconnected');
      wsRef.current = null;

      if (retriesRef.current < MAX_RETRIES) {
        const delay = BACKOFF_DELAYS[Math.min(retriesRef.current, BACKOFF_DELAYS.length - 1)];
        retriesRef.current += 1;
        timerRef.current = setTimeout(connect, delay);
      }
    };
  }, [updateStatus]);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [connect]);

  const sendMessage = useCallback((msg: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  return { connectionStatus, subscribe, unsubscribe, sendMessage };
}
