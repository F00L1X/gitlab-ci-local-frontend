import { useCallback, useRef } from 'react';
import { usePipelineStore } from '../stores/pipeline-store';
import { useSettingsStore } from '../stores/settings-store';
import { pipelineApi } from '../lib/api-client';
import type { Variable } from '../types/variables';
import type { WSServerMessage } from '../types/websocket';

interface UsePipelineOptions {
  ciFile: string;
  variables: Variable[];
  subscribe: (runId: string) => void;
  unsubscribe: (runId: string) => void;
  onTerminalWrite: (data: string) => void;
  onTerminalClear: () => void;
  debugMode: boolean;
}

// Backend sends flat messages, not nested payload
interface BackendOutputMsg {
  type: 'output';
  runId: string;
  stream: 'stdout' | 'stderr';
  data: string;
  timestamp: number;
}

interface BackendPipelineStatusMsg {
  type: 'pipeline-status';
  runId: string;
  status: 'running' | 'success' | 'failed';
  duration: number;
}

interface BackendErrorMsg {
  type: 'error';
  runId: string;
  message: string;
}

type BackendMsg = BackendOutputMsg | BackendPipelineStatusMsg | BackendErrorMsg;

export function usePipeline({
  ciFile,
  variables,
  subscribe,
  unsubscribe,
  onTerminalWrite,
  onTerminalClear,
  debugMode,
}: UsePipelineOptions) {
  const { status, runId, startRun, stopRun, setStatus, appendOutput } =
    usePipelineStore();
  const { options } = useSettingsStore();
  const runIdRef = useRef<string | null>(null);

  const handleWsMessage = useCallback(
    (msg: WSServerMessage) => {
      // Backend sends flat messages, cast to the actual shape
      const raw = msg as unknown as BackendMsg;

      if (raw.type === 'output') {
        appendOutput(raw.data);
        // In non-debug mode, skip stderr (preparing, parsing, validation messages)
        if (!debugMode && raw.stream === 'stderr') return;
        onTerminalWrite(
          raw.stream === 'stderr'
            ? `\x1b[2m${raw.data}\x1b[0m` // dim stderr in debug mode
            : raw.data,
        );
      } else if (raw.type === 'pipeline-status') {
        if (raw.status === 'running') {
          // Already set by startRun
        } else if (raw.status === 'success') {
          setStatus('success');
          onTerminalWrite('\r\n\x1b[32mPipeline completed successfully.\x1b[0m\r\n');
          if (runIdRef.current) unsubscribe(runIdRef.current);
        } else if (raw.status === 'failed') {
          setStatus('failed');
          onTerminalWrite('\r\n\x1b[31mPipeline failed.\x1b[0m\r\n');
          if (runIdRef.current) unsubscribe(runIdRef.current);
        }
      } else if (raw.type === 'error') {
        onTerminalWrite(`\r\n\x1b[31mError: ${raw.message}\x1b[0m\r\n`);
        setStatus('failed');
      }
    },
    [appendOutput, onTerminalWrite, setStatus, unsubscribe, debugMode],
  );

  const run = useCallback(async () => {
    if (status === 'running') return;

    onTerminalClear();
    onTerminalWrite(`\x1b[36mStarting pipeline: ${ciFile}\x1b[0m\r\n`);

    try {
      // Split ciFile into project cwd + filename (e.g. "rxp-logger/.gitlab-ci.yml" -> cwd="rxp-logger", file=".gitlab-ci.yml")
      const slashIdx = ciFile.indexOf('/');
      const projectCwd = slashIdx > 0 ? ciFile.slice(0, slashIdx) : '.';
      const fileName = slashIdx > 0 ? ciFile.slice(slashIdx + 1) : ciFile;

      const res = await pipelineApi.run({
        file: fileName,
        cwd: projectCwd,
        variables: variables.map((v) => ({
          key: v.key,
          value: v.value,
          type: v.type === 'file' ? 'file' : 'env_var',
          masked: v.masked,
          protected: v.protected,
        })),
        options: {
          ...options,
          rewriteProjectIncludes: options.rewriteProjectIncludes !== false,
          ...(options.gitlabToken ? { gitlabToken: options.gitlabToken } : {}),
          color: options.color !== false,
        },
      });

      runIdRef.current = res.runId;
      startRun(res.runId);
      subscribe(res.runId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      onTerminalWrite(`\r\n\x1b[31mFailed to start pipeline: ${message}\x1b[0m\r\n`);
      setStatus('failed');
    }
  }, [
    ciFile,
    options,
    startRun,
    status,
    subscribe,
    variables,
    onTerminalClear,
    onTerminalWrite,
    setStatus,
  ]);

  const stop = useCallback(async () => {
    const currentRunId = runId ?? runIdRef.current;
    if (!currentRunId) return;

    try {
      await pipelineApi.stop(currentRunId);
    } catch {
      // Best-effort stop
    }

    onTerminalWrite('\r\n\x1b[33mPipeline stopped.\x1b[0m\r\n');
    unsubscribe(currentRunId);
    stopRun();
  }, [runId, stopRun, unsubscribe, onTerminalWrite]);

  return { status, run, stop, handleWsMessage };
}
