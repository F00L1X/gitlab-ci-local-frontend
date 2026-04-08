import { useState } from 'react';
import { useSnippetStore } from '../../../stores/snippet-store';
import { SnippetCard } from './SnippetCard';

interface SnippetLibraryProps {
  currentContent: string;
  onInsert: (content: string) => void;
}

export function SnippetLibrary({ currentContent, onInsert }: SnippetLibraryProps) {
  const snippets = useSnippetStore((s) => s.snippets);
  const addSnippet = useSnippetStore((s) => s.addSnippet);
  const removeSnippet = useSnippetStore((s) => s.removeSnippet);
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    const name = saveName.trim();
    if (!name || !currentContent.trim()) return;
    addSnippet(name, currentContent);
    setSaveName('');
    setSaving(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[var(--gl-bg-default)]">
      {/* Header */}
      <div className="flex-shrink-0 px-3 pt-3 pb-2 border-b border-[var(--gl-border-default)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--gl-text-primary)] uppercase tracking-wide">Snippets</span>
          <span className="text-xs text-[var(--gl-text-secondary)]">{snippets.length}</span>
        </div>
        {saving ? (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setSaving(false); }}
              placeholder="Snippet name..."
              autoFocus
              className="flex-1 h-7 px-2 text-xs rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-primary)] placeholder:text-[var(--gl-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)] transition-colors duration-150"
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={!saveName.trim() || !currentContent.trim()}
              className="h-7 px-2 rounded text-xs font-medium bg-[var(--gl-color-purple)] text-white hover:opacity-90 disabled:opacity-40 transition-opacity duration-100"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setSaving(false)}
              className="h-7 px-1.5 rounded text-xs text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] transition-colors duration-100"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSaving(true)}
            disabled={!currentContent.trim()}
            className="w-full h-7 rounded text-xs font-medium border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:border-[var(--gl-text-secondary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-100"
          >
            + Save current as snippet
          </button>
        )}
      </div>

      {/* Snippet list */}
      <div className="flex-1 overflow-y-auto">
        {snippets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 p-4 text-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gl-text-secondary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-40">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="text-xs text-[var(--gl-text-secondary)]">No saved snippets yet.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2 p-2">
            {snippets.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                onInsert={onInsert}
                onDelete={removeSnippet}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
