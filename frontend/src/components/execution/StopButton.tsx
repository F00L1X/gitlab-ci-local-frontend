interface StopButtonProps {
  onClick: () => void;
  visible?: boolean;
}

export function StopButton({ onClick, visible }: StopButtonProps) {
  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 h-8 px-3 rounded text-sm font-medium text-white bg-[var(--gl-color-red)] hover:brightness-110 active:brightness-95 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--gl-color-red)]"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      </svg>
      Stop
    </button>
  );
}
