interface RunButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function RunButton({ onClick, disabled }: RunButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        'flex items-center gap-1.5 h-8 px-3 rounded text-sm font-medium text-white',
        'transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--gl-color-green)]',
        disabled
          ? 'opacity-50 cursor-not-allowed bg-[var(--gl-color-green)]'
          : 'bg-[var(--gl-color-green)] hover:brightness-110 active:brightness-95',
      ].join(' ')}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
      Run Pipeline
    </button>
  );
}
