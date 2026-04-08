import { Tooltip } from '../shared/Tooltip';

interface TerminalToolbarProps {
  onClear: () => void;
  onScrollToBottom: () => void;
  onCopyAll: () => void;
  onDownload: () => void;
  debugMode: boolean;
  onToggleDebug: () => void;
}

interface ToolbarButtonProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}

function ToolbarButton({ label, onClick, children, active }: ToolbarButtonProps) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className={[
          'h-6 px-1.5 flex items-center justify-center gap-1 rounded text-xs transition-colors duration-150',
          active
            ? 'text-[var(--gl-color-orange)] bg-[var(--gl-color-orange)]/10 hover:bg-[var(--gl-color-orange)]/20'
            : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:bg-[var(--gl-border-default)]',
        ].join(' ')}
      >
        {children}
      </button>
    </Tooltip>
  );
}

export function TerminalToolbar({
  onClear,
  onScrollToBottom,
  onCopyAll,
  onDownload,
  debugMode,
  onToggleDebug,
}: TerminalToolbarProps) {
  return (
    <div className="flex items-center gap-0.5 px-2 py-1 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)]">
      <span className="text-xs text-[var(--gl-text-secondary)] mr-1.5">Terminal</span>
      <div className="ml-auto flex items-center gap-0.5">
        <ToolbarButton label={debugMode ? 'Debug Mode: ON (showing stderr)' : 'Debug Mode: OFF'} onClick={onToggleDebug} active={debugMode}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 0 0-7.07 17.07A10 10 0 0 0 12 22a10 10 0 0 0 7.07-2.93A10 10 0 0 0 12 2z" />
            <path d="M8 12h8" />
            <path d="M12 8v8" />
          </svg>
          <span className="hidden sm:inline">Debug</span>
        </ToolbarButton>

        <div className="w-px h-4 bg-[var(--gl-border-default)] mx-0.5" />

        <ToolbarButton label="Copy Output" onClick={onCopyAll}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span className="hidden sm:inline">Copy</span>
        </ToolbarButton>

        <ToolbarButton label="Clear" onClick={onClear}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </ToolbarButton>

        <ToolbarButton label="Scroll to Bottom" onClick={onScrollToBottom}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
        </ToolbarButton>

        <ToolbarButton label="Download Log" onClick={onDownload}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </ToolbarButton>
      </div>
    </div>
  );
}
