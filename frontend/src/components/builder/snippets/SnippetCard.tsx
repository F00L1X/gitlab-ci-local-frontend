import type { Snippet } from '../../../stores/snippet-store';

interface SnippetCardProps {
  snippet: Snippet;
  onInsert: (content: string) => void;
  onDelete: (id: string) => void;
}

export function SnippetCard({ snippet, onInsert, onDelete }: SnippetCardProps) {
  const preview = snippet.content.split('\n').slice(0, 3).join('\n');
  const date = new Date(snippet.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="border border-[var(--gl-border-default)] rounded-lg bg-[var(--gl-bg-default)] overflow-hidden">
      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-medium text-[var(--gl-text-primary)] truncate flex-1">
            {snippet.name}
          </span>
          <span className="text-xs text-[var(--gl-text-secondary)] flex-shrink-0">{date}</span>
        </div>
        <pre className="text-xs font-mono text-[var(--gl-text-secondary)] bg-[var(--gl-bg-subtle)] rounded px-2 py-1.5 overflow-hidden whitespace-pre-wrap line-clamp-3">
          {preview}
        </pre>
      </div>
      <div className="flex items-center gap-1.5 px-3 pb-2.5">
        <button
          type="button"
          onClick={() => onInsert(snippet.content)}
          className="flex-1 h-6 rounded text-xs font-medium bg-[var(--gl-color-purple)] text-white hover:opacity-90 transition-opacity duration-100"
        >
          Insert
        </button>
        <button
          type="button"
          onClick={() => onDelete(snippet.id)}
          className="h-6 px-2 rounded text-xs text-[var(--gl-color-red)] border border-[var(--gl-color-red)]/30 hover:bg-[var(--gl-color-red)]/10 transition-colors duration-100"
          aria-label="Delete snippet"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
