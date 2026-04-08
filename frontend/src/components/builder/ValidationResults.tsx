import { useState } from 'react';
import { ValidationItem } from './ValidationItem';
import type { ValidationIssue } from '../../types/builder';

interface ValidationResultsProps {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
  onClickIssue: (line: number) => void;
  onApplyFix?: (newContent: string) => void;
  editorContent?: string;
}

export function ValidationResults({ errors, warnings, info, onClickIssue, onApplyFix, editorContent }: ValidationResultsProps) {
  const [showErrors, setShowErrors] = useState(true);
  const [showWarnings, setShowWarnings] = useState(true);
  const [showInfo, setShowInfo] = useState(true);

  const total = errors.length + warnings.length + info.length;

  const visibleItems: ValidationIssue[] = [
    ...(showErrors ? errors : []),
    ...(showWarnings ? warnings : []),
    ...(showInfo ? info : []),
  ].sort((a, b) => a.line - b.line);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-3 py-2 border-b border-[var(--gl-border-default)] flex-shrink-0">
        <span className="text-xs font-semibold text-[var(--gl-text-primary)]">
          {total === 0 ? 'No issues' : `${total} issue${total !== 1 ? 's' : ''}`}
        </span>
        <div className="flex items-center gap-1 ml-auto">
          <FilterToggle
            label={`${errors.length} errors`}
            active={showErrors}
            color="text-[var(--gl-color-red)]"
            onClick={() => setShowErrors((v) => !v)}
          />
          <FilterToggle
            label={`${warnings.length} warnings`}
            active={showWarnings}
            color="text-[var(--gl-color-orange)]"
            onClick={() => setShowWarnings((v) => !v)}
          />
          <FilterToggle
            label={`${info.length} info`}
            active={showInfo}
            color="text-[var(--gl-color-blue)]"
            onClick={() => setShowInfo((v) => !v)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--gl-border-default)]">
        {visibleItems.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-[var(--gl-text-secondary)] p-4">
            {total === 0 ? 'No validation issues found.' : 'All filters hidden.'}
          </div>
        ) : (
          visibleItems.map((issue, idx) => (
            <ValidationItem
              key={`${issue.line}-${issue.rule}-${idx}`}
              issue={issue}
              onClick={onClickIssue}
              onApplyFix={onApplyFix}
              editorContent={editorContent}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface FilterToggleProps {
  label: string;
  active: boolean;
  color: string;
  onClick: () => void;
}

function FilterToggle({ label, active, color, onClick }: FilterToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'text-xs px-2 py-0.5 rounded border transition-colors duration-100',
        active
          ? `${color} border-current bg-transparent`
          : 'text-[var(--gl-text-secondary)] border-[var(--gl-border-default)] opacity-50',
      ].join(' ')}
    >
      {label}
    </button>
  );
}
