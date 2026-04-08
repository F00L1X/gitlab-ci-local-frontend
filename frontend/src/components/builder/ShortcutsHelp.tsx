import { useEffect } from 'react';

interface ShortcutsHelpProps {
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], description: 'Validate YAML (Validator / Builder tab)' },
  { keys: ['Ctrl', 'S'], description: 'Download / export .gitlab-ci.yml' },
  { keys: ['Ctrl', 'Shift', 'F'], description: 'Format YAML' },
  { keys: ['Ctrl', '/'], description: 'Toggle comment on selected lines' },
  { keys: ['?'], description: 'Show this shortcuts reference' },
  { keys: ['Ctrl', 'Enter'], description: 'Run pipeline (Pipeline tab)' },
  { keys: ['Esc'], description: 'Stop running pipeline' },
];

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-primary)]">
      {children}
    </kbd>
  );
}

export function ShortcutsHelp({ onClose }: ShortcutsHelpProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-[var(--gl-bg-default)] border border-[var(--gl-border-default)] rounded-lg shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[var(--gl-text-primary)]">Keyboard Shortcuts</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <table className="w-full text-sm border-collapse">
          <tbody>
            {SHORTCUTS.map((s, i) => (
              <tr key={i} className="border-b border-[var(--gl-border-default)] last:border-0">
                <td className="py-2 pr-4 text-[var(--gl-text-secondary)]">{s.description}</td>
                <td className="py-2 text-right whitespace-nowrap">
                  <span className="inline-flex items-center gap-1">
                    {s.keys.map((k, ki) => (
                      <span key={ki} className="inline-flex items-center gap-1">
                        {ki > 0 && <span className="text-[var(--gl-text-secondary)] text-xs">+</span>}
                        <Kbd>{k}</Kbd>
                      </span>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-xs text-[var(--gl-text-secondary)]">
          Press <Kbd>Esc</Kbd> or click outside to close.
        </p>
      </div>
    </div>
  );
}
