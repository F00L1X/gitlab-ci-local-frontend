import type { PipelineStatus } from '../../types/pipeline';

type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

interface StatusBarProps {
  connectionStatus: ConnectionStatus;
  lastPipelineStatus?: PipelineStatus;
}

const connectionColors: Record<ConnectionStatus, string> = {
  connected: 'var(--gl-color-green)',
  disconnected: 'var(--gl-color-red)',
  reconnecting: 'var(--gl-color-orange)',
};

const pipelineLabels: Record<PipelineStatus, string> = {
  idle: 'Idle',
  running: 'Running',
  success: 'Passed',
  failed: 'Failed',
};

const pipelineColors: Record<PipelineStatus, string> = {
  idle: 'var(--gl-text-secondary)',
  running: 'var(--gl-color-blue)',
  success: 'var(--gl-color-green)',
  failed: 'var(--gl-color-red)',
};

export function StatusBar({ connectionStatus, lastPipelineStatus }: StatusBarProps) {
  return (
    <footer className="h-6 flex items-center justify-between px-3 border-t border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)]">
      <div className="flex items-center gap-1.5">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: connectionColors[connectionStatus] }}
        />
        <span className="text-xs text-[var(--gl-text-secondary)] capitalize">
          {connectionStatus}
        </span>
      </div>

      {lastPipelineStatus && lastPipelineStatus !== 'idle' && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[var(--gl-text-secondary)]">Last run:</span>
          <span
            className="text-xs font-medium"
            style={{ color: pipelineColors[lastPipelineStatus] }}
          >
            {pipelineLabels[lastPipelineStatus]}
          </span>
        </div>
      )}
    </footer>
  );
}
