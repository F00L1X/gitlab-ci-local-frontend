import type { Variable, VariableType } from '../../types/variables';

interface VariableRowProps {
  variable: Variable;
  onChange: (updated: Variable) => void;
  onDelete: () => void;
}

const KEY_PATTERN = /^\w*$/;

export function VariableRow({ variable, onChange, onDelete }: VariableRowProps) {
  const { key, value, type, masked, protected: isProtected } = variable;

  const update = (patch: Partial<Variable>) => onChange({ ...variable, ...patch });

  const keyError = key !== '' && !KEY_PATTERN.test(key);

  return (
    <div className="flex items-center gap-1.5 py-1.5 border-b border-[var(--gl-border-default)] last:border-0">
      {/* Key */}
      <input
        type="text"
        value={key}
        placeholder="KEY"
        onChange={(e) => update({ key: e.target.value })}
        className={[
          'flex-1 min-w-0 h-7 rounded px-2 text-xs font-mono border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
          'focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)]',
          'placeholder:text-[var(--gl-text-secondary)] transition-colors duration-150',
          keyError
            ? 'border-[var(--gl-color-red)]'
            : 'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
        ].join(' ')}
      />

      {/* Value */}
      <input
        type={masked ? 'password' : 'text'}
        value={value}
        placeholder="Value"
        onChange={(e) => update({ value: e.target.value })}
        className="flex-1 min-w-0 h-7 rounded px-2 text-xs font-mono border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)] placeholder:text-[var(--gl-text-secondary)] hover:border-[var(--gl-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)] transition-colors duration-150"
      />

      {/* Type */}
      <select
        value={type}
        onChange={(e) => update({ type: e.target.value as VariableType })}
        className="h-7 rounded px-1.5 text-xs border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)] transition-colors duration-150 cursor-pointer"
      >
        <option value="variable">Variable</option>
        <option value="file">File</option>
      </select>

      {/* Masked toggle */}
      <button
        type="button"
        onClick={() => update({ masked: !masked })}
        title={masked ? 'Unmask value' : 'Mask value'}
        aria-pressed={masked}
        className={[
          'h-7 w-7 flex items-center justify-center rounded border transition-colors duration-150',
          masked
            ? 'border-[var(--gl-color-purple)] text-[var(--gl-color-purple)]'
            : 'border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:border-[var(--gl-text-secondary)]',
        ].join(' ')}
      >
        {masked ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>

      {/* Protected toggle */}
      <button
        type="button"
        onClick={() => update({ protected: !isProtected })}
        title={isProtected ? 'Unprotect variable' : 'Protect variable'}
        aria-pressed={isProtected}
        className={[
          'h-7 w-7 flex items-center justify-center rounded border transition-colors duration-150',
          isProtected
            ? 'border-[var(--gl-color-purple)] text-[var(--gl-color-purple)]'
            : 'border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:border-[var(--gl-text-secondary)]',
        ].join(' ')}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </button>

      {/* Delete */}
      <button
        type="button"
        onClick={onDelete}
        title="Delete variable"
        className="h-7 w-7 flex items-center justify-center rounded border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:border-[var(--gl-color-red)] hover:text-[var(--gl-color-red)] transition-colors duration-150"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
      </button>
    </div>
  );
}
