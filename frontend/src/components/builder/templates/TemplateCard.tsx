import { useState } from 'react';
import { templateApi } from '../../../lib/api-client';
import type { Template } from '../../../types/builder';

interface TemplateCardProps {
  template: Template;
  onInsert: (content: string, name: string) => void;
}

export function TemplateCard({ template, onInsert }: TemplateCardProps) {
  const [previewing, setPreviewing] = useState(false);
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInsert = async () => {
    setLoading(true);
    try {
      const data = await templateApi.get(template.key);
      onInsert(data.content, data.name);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    if (previewing) {
      setPreviewing(false);
      return;
    }
    if (!previewContent) {
      setLoading(true);
      try {
        const data = await templateApi.get(template.key);
        setPreviewContent(data.content);
      } catch {
        setPreviewContent('# Failed to load template');
      } finally {
        setLoading(false);
      }
    }
    setPreviewing(true);
  };

  return (
    <div className="border border-[var(--gl-border-default)] rounded-lg bg-[var(--gl-bg-default)] overflow-hidden">
      <div className="px-3 py-2.5 flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-[var(--gl-text-primary)] truncate">{template.name}</div>
          <div className="text-xs text-[var(--gl-text-secondary)] mt-0.5 truncate">{template.category}</div>
        </div>
        <span className="flex-shrink-0 text-xs px-1.5 py-0.5 rounded bg-[var(--gl-color-purple)]/10 text-[var(--gl-color-purple)] font-medium">
          {template.category}
        </span>
      </div>

      <div className="flex items-center gap-1.5 px-3 pb-2.5">
        <button
          type="button"
          onClick={() => void handleInsert()}
          disabled={loading}
          className="flex-1 h-7 rounded text-xs font-medium bg-[var(--gl-color-purple)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity duration-100"
        >
          {loading ? 'Loading...' : 'Insert'}
        </button>
        <button
          type="button"
          onClick={() => void handlePreview()}
          disabled={loading}
          className={[
            'h-7 px-2.5 rounded text-xs font-medium border transition-colors duration-100 disabled:opacity-50',
            previewing
              ? 'bg-[var(--gl-color-purple)]/10 text-[var(--gl-color-purple)] border-[var(--gl-color-purple)]/30'
              : 'text-[var(--gl-text-secondary)] border-[var(--gl-border-default)] hover:text-[var(--gl-text-primary)] hover:border-[var(--gl-text-secondary)]',
          ].join(' ')}
        >
          Preview
        </button>
      </div>

      {previewing && previewContent && (
        <div className="border-t border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)]">
          <pre className="text-xs font-mono p-3 overflow-x-auto max-h-48 text-[var(--gl-text-primary)] whitespace-pre leading-relaxed">
            {previewContent}
          </pre>
        </div>
      )}
    </div>
  );
}
