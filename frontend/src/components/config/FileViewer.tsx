import { useState, useEffect } from 'react';
import { filesApi } from '../../lib/api-client';

interface FileViewerProps {
  filePath: string;
  onClose: () => void;
}

export function FileViewer({ filePath, onClose }: FileViewerProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    filesApi
      .read(filePath)
      .then((res) => setContent(res.content))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load file'))
      .finally(() => setLoading(false));
  }, [filePath]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[90vw] max-w-4xl max-h-[85vh] flex flex-col rounded-lg border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] rounded-t-lg">
          <div className="flex items-center gap-2 min-w-0">
            <svg
              className="w-4 h-4 flex-shrink-0 text-[var(--gl-color-purple)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span className="text-sm font-medium text-[var(--gl-text-primary)] truncate">
              {filePath}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--gl-border-default)] transition-colors duration-150"
            title="Close (Esc)"
          >
            <svg
              className="w-5 h-5 text-[var(--gl-text-secondary)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-0">
          {loading && (
            <div className="flex items-center justify-center h-32">
              <span className="text-sm text-[var(--gl-text-secondary)]">Loading...</span>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-32">
              <span className="text-sm text-[var(--gl-color-red)]">{error}</span>
            </div>
          )}
          {content !== null && !loading && (
            <pre className="text-xs leading-5 font-mono p-4 overflow-x-auto">
              <code>
                {content.split('\n').map((line, i) => (
                  <div key={i} className="flex hover:bg-[var(--gl-bg-subtle)] transition-colors">
                    <span className="inline-block w-10 flex-shrink-0 text-right pr-3 select-none text-[var(--gl-text-secondary)] opacity-60">
                      {i + 1}
                    </span>
                    <span className="text-[var(--gl-text-primary)]">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] rounded-b-lg">
          <span className="text-xs text-[var(--gl-text-secondary)]">
            {content !== null ? `${content.split('\n').length} lines` : ''}
          </span>
          <button
            onClick={async () => {
              if (content) {
                await navigator.clipboard.writeText(content);
              }
            }}
            className="px-3 py-1 text-xs rounded border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-bg-subtle)] hover:text-[var(--gl-text-primary)] transition-colors duration-150"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
