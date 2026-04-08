interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
}

export function SelectInput({
  id,
  name,
  label,
  value,
  onChange,
  options,
  disabled,
  className = '',
}: SelectInputProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-[var(--gl-text-secondary)]">
          {label}
        </label>
      )}
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={[
          'h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
          'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
          'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
          'transition-colors duration-150 cursor-pointer',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ].join(' ')}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
