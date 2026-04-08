import { Tooltip } from '../shared/Tooltip';

interface EditorToolbarProps {
  content: string;
  onCopy: () => void;
  onDownload: () => void;
  onFormat: () => void;
  onClear: () => void;
  onRunInPipeline: () => void;
}

interface ToolbarButtonProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'default' | 'green';
  disabled?: boolean;
}

function ToolbarButton({ label, onClick, children, variant = 'default', disabled }: ToolbarButtonProps) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className={[
          'h-6 px-1.5 flex items-center justify-center gap-1 rounded text-xs transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed',
          variant === 'green'
            ? 'text-[var(--gl-color-green)] bg-[var(--gl-color-green)]/10 hover:bg-[var(--gl-color-green)]/20'
            : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:bg-[var(--gl-border-default)]',
        ].join(' ')}
      >
        {children}
      </button>
    </Tooltip>
  );
}

export function EditorToolbar({ content, onCopy, onDownload, onFormat, onClear, onRunInPipeline }: EditorToolbarProps) {
  return (
    <div className="flex items-center gap-0.5 px-2 py-1 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] flex-shrink-0">
      <span className="text-xs text-[var(--gl-text-secondary)] mr-1.5">Pipeline Builder</span>
      <div className="ml-auto flex items-center gap-0.5">
        <ToolbarButton label="Copy YAML" onClick={onCopy} disabled={!content.trim()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span className="hidden sm:inline">Copy</span>
        </ToolbarButton>

        <ToolbarButton label="Download .gitlab-ci.yml" onClick={onDownload} disabled={!content.trim()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span className="hidden sm:inline">Download</span>
        </ToolbarButton>

        <ToolbarButton label="Format YAML" onClick={onFormat} disabled={!content.trim()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="21" y1="10" x2="7" y2="10" />
            <line x1="21" y1="6" x2="3" y2="6" />
            <line x1="21" y1="14" x2="3" y2="14" />
            <line x1="21" y1="18" x2="7" y2="18" />
          </svg>
          <span className="hidden sm:inline">Format</span>
        </ToolbarButton>

        <ToolbarButton label="Clear editor" onClick={onClear} disabled={!content.trim()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
          <span className="hidden sm:inline">Clear</span>
        </ToolbarButton>

        <div className="w-px h-4 bg-[var(--gl-border-default)] mx-0.5" />

        <ToolbarButton label="Run in Pipeline" onClick={onRunInPipeline} variant="green" disabled={!content.trim()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          <span className="hidden sm:inline">Run in Pipeline</span>
        </ToolbarButton>
      </div>
    </div>
  );
}
