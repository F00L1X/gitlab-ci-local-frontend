interface NumberInputProps {
  id?: string;
  name?: string;
  label?: string;
  value: number | '';
  onChange: (value: number | '') => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function NumberInput({
  id,
  name,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  placeholder,
  disabled,
  className = '',
}: NumberInputProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-[var(--gl-text-secondary)]">
          {label}
        </label>
      )}
      <input
        id={id}
        name={name}
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === '' ? '' : Number(v));
        }}
        className={[
          'h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
          'placeholder:text-[var(--gl-text-secondary)]',
          'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
          'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
          'transition-colors duration-150',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ].join(' ')}
      />
    </div>
  );
}
