import type { ValidationIssue } from '../../types/builder';
import { applyQuickFix } from '../../lib/quick-fixes';

interface ValidationItemProps {
  issue: ValidationIssue;
  onClick: (line: number) => void;
  onApplyFix?: (newContent: string) => void;
  editorContent?: string;
}

function ErrorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

const severityConfig = {
  error: { icon: <ErrorIcon />, color: 'text-[var(--gl-color-red)]' },
  warning: { icon: <WarningIcon />, color: 'text-[var(--gl-color-orange)]' },
  info: { icon: <InfoIcon />, color: 'text-[var(--gl-color-blue)]' },
};

export function ValidationItem({ issue, onClick, onApplyFix, editorContent }: ValidationItemProps) {
  const config = severityConfig[issue.severity];

  const handleFixClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (issue.quickFix && onApplyFix && editorContent !== undefined) {
      const newContent = applyQuickFix(editorContent, issue.quickFix);
      onApplyFix(newContent);
    }
  };

  return (
    <button
      type="button"
      onClick={() => onClick(issue.line)}
      className="w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-[var(--gl-bg-subtle)] transition-colors duration-100 group"
    >
      <span className={['flex-shrink-0 mt-0.5', config.color].join(' ')}>{config.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[var(--gl-text-secondary)] flex-shrink-0">
            Line {issue.line}
          </span>
          <span className="text-sm text-[var(--gl-text-primary)] leading-snug break-words">
            {issue.message}
          </span>
        </div>
        {issue.rule && (
          <span className="text-xs text-[var(--gl-text-secondary)] mt-0.5 block">{issue.rule}</span>
        )}
      </div>
      {issue.quickFix && onApplyFix && editorContent !== undefined && (
        <button
          type="button"
          onClick={handleFixClick}
          className="flex-shrink-0 text-xs px-2 py-0.5 rounded border border-[var(--gl-color-orange)] text-[var(--gl-color-orange)] hover:bg-[var(--gl-color-orange)] hover:text-white transition-colors duration-100 opacity-0 group-hover:opacity-100"
        >
          Fix
        </button>
      )}
    </button>
  );
}
