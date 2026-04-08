import { useEffect } from 'react';

interface BuilderShortcuts {
  activeTab: 'validator' | 'builder' | 'visualizer';
  onValidate: () => void;
  onDownload: () => void;
  onFormat: () => void;
  onShowHelp: () => void;
  enabled?: boolean;
}

export function useBuilderShortcuts({
  activeTab,
  onValidate,
  onDownload,
  onFormat,
  onShowHelp,
  enabled = true,
}: BuilderShortcuts) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;

      // Ctrl+Enter: validate (validator tab) or dry-run trigger (builder/visualizer)
      if (ctrl && e.key === 'Enter') {
        e.preventDefault();
        if (activeTab === 'validator' || activeTab === 'builder') {
          onValidate();
        }
        return;
      }

      // Ctrl+S: download/export YAML
      if (ctrl && e.key === 's') {
        e.preventDefault();
        onDownload();
        return;
      }

      // Ctrl+Shift+F: format YAML
      if (ctrl && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        onFormat();
        return;
      }

      // ?: show shortcuts help (not when typing in an input)
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        const isEditable =
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('.cm-editor') !== null;
        if (!isEditable) {
          e.preventDefault();
          onShowHelp();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeTab, onValidate, onDownload, onFormat, onShowHelp, enabled]);
}
