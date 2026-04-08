import { useState, useCallback } from 'react';
import { useBuilderStore } from '../../stores/builder-store';
import { useValidation } from '../../hooks/use-validation';
import { useBuilderShortcuts } from '../../hooks/use-builder-shortcuts';
import { ValidatorTab } from './ValidatorTab';
import { BuilderTab } from './BuilderTab';
import { VisualizerTab } from './visualizer/VisualizerTab';
import { ShortcutsHelp } from './ShortcutsHelp';
import { ErrorBoundary } from '../shared/ErrorBoundary';

type Tab = 'validator' | 'builder' | 'visualizer';

const tabs: { id: Tab; label: string }[] = [
  { id: 'validator', label: 'Validator' },
  { id: 'builder', label: 'Builder' },
  { id: 'visualizer', label: 'Visualizer' },
];

export function BuilderView() {
  const activeTab = useBuilderStore((s) => s.activeTab);
  const setActiveTab = useBuilderStore((s) => s.setActiveTab);
  const editorContent = useBuilderStore((s) => s.editorContent);
  const setEditorContent = useBuilderStore((s) => s.setEditorContent);
  const [showHelp, setShowHelp] = useState(false);
  const { validate } = useValidation(editorContent);

  const handleDownload = useCallback(() => {
    if (!editorContent.trim()) return;
    const blob = new Blob([editorContent], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '.gitlab-ci.yml';
    a.click();
    URL.revokeObjectURL(url);
  }, [editorContent]);

  const handleFormat = useCallback(() => {
    if (!editorContent.trim()) return;
    const formatted = editorContent
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    setEditorContent(formatted + '\n');
  }, [editorContent, setEditorContent]);

  const handleValidate = useCallback(() => {
    void validate();
  }, [validate]);

  const handleShowHelp = useCallback(() => {
    setShowHelp(true);
  }, []);

  useBuilderShortcuts({
    activeTab,
    onValidate: handleValidate,
    onDownload: handleDownload,
    onFormat: handleFormat,
    onShowHelp: handleShowHelp,
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div className="flex-shrink-0 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-default)]">
        <div className="flex items-end gap-0 px-4">
          {tabs.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={[
                  'relative px-4 py-3 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gl-color-purple)]',
                  active
                    ? 'text-[var(--gl-color-purple)] border-b-2 border-[var(--gl-color-purple)]'
                    : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] border-b-2 border-transparent',
                ].join(' ')}
              >
                {label}
              </button>
            );
          })}

          {/* Help button */}
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="ml-auto self-center p-1.5 rounded text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:bg-[var(--gl-border-default)] transition-colors duration-150"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        <ErrorBoundary>
          {activeTab === 'validator' && <ValidatorTab />}
          {activeTab === 'builder' && <BuilderTab />}
          {activeTab === 'visualizer' && <VisualizerTab />}
        </ErrorBoundary>
      </div>

      {showHelp && <ShortcutsHelp onClose={() => setShowHelp(false)} />}
    </div>
  );
}
