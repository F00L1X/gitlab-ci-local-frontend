import { useEffect } from 'react';

interface KeyboardShortcuts {
  onRun: () => void;
  onStop: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({ onRun, onStop, enabled = true }: KeyboardShortcuts) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      // Ctrl+Enter / Cmd+Enter → Run
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        onRun();
        return;
      }
      // Escape → Stop (only when not focused on an input/textarea)
      if (e.key === 'Escape') {
        const target = e.target as HTMLElement;
        const isInput =
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT';
        if (!isInput) {
          e.preventDefault();
          onStop();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onRun, onStop, enabled]);
}
