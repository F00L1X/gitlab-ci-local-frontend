interface TextInputProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'password';
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function TextInput({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  error,
  disabled,
  className = '',
}: TextInputProps) {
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
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={[
          'h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
          'placeholder:text-[var(--gl-text-secondary)]',
          'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)] focus:ring-offset-0',
          'transition-colors duration-150',
          error
            ? 'border-[var(--gl-color-red)]'
            : 'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ].join(' ')}
      />
      {error && <span className="text-xs text-[var(--gl-color-red)]">{error}</span>}
    </div>
  );
}
