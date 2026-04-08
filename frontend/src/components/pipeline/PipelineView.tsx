import { useState, useRef, useCallback } from 'react';
import { FilePicker } from '../config/FilePicker';
import { FileViewer } from '../config/FileViewer';
import { RegistryBanner } from '../config/RegistryBanner';
import { RunButton } from '../execution/RunButton';
import { StopButton } from '../execution/StopButton';
import { ExecutionStatus } from '../execution/ExecutionStatus';
import { TerminalOutput, type TerminalOutputRef } from '../terminal/TerminalOutput';
import { TerminalToolbar } from '../terminal/TerminalToolbar';
import { JobList } from './JobList';
import { useWebSocket, type WsConnectionStatus } from '../../hooks/use-websocket';
import { usePipeline } from '../../hooks/use-pipeline';
import { usePipelineStore } from '../../stores/pipeline-store';
import { useKeyboardShortcuts } from '../../hooks/use-keyboard-shortcuts';
import { useVariablesStore } from '../../stores/variables-store';
import type { Variable } from '../../types/variables';
import type { ToastVariant } from '../shared/Toast';

interface PipelineViewProps {
  onConnectionStatusChange?: (status: WsConnectionStatus) => void;
  onToast?: (message: string, variant: ToastVariant) => void;
}

export function PipelineView({ onConnectionStatusChange, onToast }: PipelineViewProps) {
  const [ciFile, setCiFile] = useState('');
  const [viewingFile, setViewingFile] = useState<string | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const variables = useVariablesStore((s) => s.variables);
  const setVariables = useVariablesStore((s) => s.setVariables);

  const handleRegistryApply = useCallback((newVars: Variable[]) => {
    const existingKeys = new Set(variables.map((v) => v.key));
    const fresh = newVars.filter((v) => !existingKeys.has(v.key));
    setVariables([...variables, ...fresh]);
  }, [variables, setVariables]);
  const terminalRef = useRef<TerminalOutputRef>(null);
  const jobs = usePipelineStore((s) => s.jobs);

  const onTerminalWrite = useCallback((data: string) => {
    terminalRef.current?.write(data);
  }, []);

  const onTerminalClear = useCallback(() => {
    terminalRef.current?.clear();
  }, []);

  const { connectionStatus, subscribe, unsubscribe } = useWebSocket({
    onMessage: (msg) => handleWsMessage(msg),
    onStatusChange: onConnectionStatusChange,
  });

  const { status, run, stop, handleWsMessage } = usePipeline({
    ciFile,
    variables,
    subscribe,
    unsubscribe,
    onTerminalWrite,
    onTerminalClear,
    debugMode,
  });

  const handleRun = useCallback(() => {
    if (status !== 'running') void run();
  }, [status, run]);

  const handleStop = useCallback(() => {
    if (status === 'running') void stop();
  }, [status, stop]);

  useKeyboardShortcuts({ onRun: handleRun, onStop: handleStop });

  const handleCopyAll = async () => {
    const content = terminalRef.current?.getContent() ?? '';
    try {
      await navigator.clipboard.writeText(content);
      onToast?.('Log copied to clipboard', 'success');
    } catch {
      onToast?.('Failed to copy to clipboard', 'error');
    }
  };

  const handleDownload = () => {
    const content = terminalRef.current?.getContent() ?? '';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipeline-log-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Log downloaded', 'info');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {viewingFile && (
        <FileViewer filePath={viewingFile} onClose={() => setViewingFile(null)} />
      )}
      {/* Top toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] flex-shrink-0 flex-wrap">
        <div className="flex-1 min-w-48 max-w-xs">
          <FilePicker value={ciFile} onChange={setCiFile} disabled={status === 'running'} onViewFile={setViewingFile} />
        </div>
        <div className="flex items-center gap-2 ml-auto">
          {connectionStatus !== 'connected' && (
            <span className="text-xs text-[var(--gl-text-secondary)] capitalize hidden sm:inline">
              {connectionStatus}
            </span>
          )}
          <ExecutionStatus status={status} />
          <RunButton onClick={handleRun} disabled={status === 'running'} />
          <StopButton onClick={handleStop} visible={status === 'running'} />
        </div>
      </div>

      {/* Registry banner */}
      {ciFile && (
        <div className="px-3 pt-2 flex-shrink-0">
          <RegistryBanner ciFile={ciFile} onApply={handleRegistryApply} />
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <TerminalToolbar
            onClear={() => terminalRef.current?.clear()}
            onScrollToBottom={() => terminalRef.current?.scrollToBottom()}
            onCopyAll={handleCopyAll}
            onDownload={handleDownload}
            debugMode={debugMode}
            onToggleDebug={() => setDebugMode((d) => !d)}
          />
          <div className="flex-1 overflow-hidden">
            <TerminalOutput ref={terminalRef} className="h-full" />
          </div>
          <div className="h-36 flex-shrink-0 border-t border-[var(--gl-border-default)] overflow-y-auto">
            <JobList jobs={jobs} />
          </div>
        </div>
      </div>
    </div>
  );
}
