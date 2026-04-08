interface ArrayInputProps {
  label?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function ArrayInput({
  label,
  values,
  onChange,
  placeholder,
  disabled,
  className = '',
}: ArrayInputProps) {
  const update = (index: number, val: string) => {
    const next = [...values];
    next[index] = val;
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const add = () => onChange([...values, '']);

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-[var(--gl-text-secondary)]">
          {label}
        </label>
      )}
      <div className="flex flex-col gap-1.5">
        {values.map((val, i) => (
          <div key={i} className="flex gap-1.5">
            <input
              type="text"
              value={val}
              placeholder={placeholder}
              disabled={disabled}
              onChange={(e) => update(i, e.target.value)}
              className={[
                'flex-1 h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
                'placeholder:text-[var(--gl-text-secondary)]',
                'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
                'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
                'transition-colors duration-150',
              ].join(' ')}
            />
            <button
              type="button"
              onClick={() => remove(i)}
              disabled={disabled}
              aria-label="Remove"
              className="h-8 w-8 flex items-center justify-center rounded border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:border-[var(--gl-color-red)] hover:text-[var(--gl-color-red)] transition-colors duration-150"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          disabled={disabled}
          className="h-8 flex items-center gap-1.5 px-2.5 text-sm rounded border border-dashed border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:border-[var(--gl-color-purple)] hover:text-[var(--gl-color-purple)] transition-colors duration-150"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add
        </button>
      </div>
    </div>
  );
}
