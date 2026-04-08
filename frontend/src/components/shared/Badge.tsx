export type BadgeVariant = 'success' | 'failed' | 'running' | 'warning' | 'idle' | 'info';

interface BadgeProps {
  variant: BadgeVariant;
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-[#ddfbe9] text-[var(--gl-color-green)] dark:bg-[#103828] dark:text-[#4ae17c]',
  failed: 'bg-[#fdd9d7] text-[var(--gl-color-red)] dark:bg-[#3b1510] dark:text-[#f66a59]',
  running: 'bg-[#ddeeff] text-[var(--gl-color-blue)] dark:bg-[#102340] dark:text-[#5ca8f4]',
  warning: 'bg-[#fff4d6] text-[var(--gl-color-orange)] dark:bg-[#3d2a00] dark:text-[#e9a825]',
  idle: 'bg-[var(--gl-bg-subtle)] text-[var(--gl-text-secondary)]',
  info: 'bg-[#ddeeff] text-[var(--gl-color-blue)] dark:bg-[#102340] dark:text-[#5ca8f4]',
};

export function Badge({ variant, label, children, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {variant === 'running' && (
        <span className="inline-block h-2 w-2 rounded-full border-2 border-current border-t-transparent animate-spin" />
      )}
      {label ?? children}
    </span>
  );
}
