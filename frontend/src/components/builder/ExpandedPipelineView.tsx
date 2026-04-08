import { useState } from 'react';
import { pipelineApi } from '../../lib/api-client';
import { YamlEditor } from './YamlEditor';

interface Props {
  content: string;
}

type ViewTab = 'original' | 'expanded';

export function ExpandedPipelineView({ content }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('original');

  const handleExpand = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await pipelineApi.expand(content);
      setExpanded(res.expanded);
      setActiveTab('expanded');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to expand includes');
    } finally {
      setLoading(false);
    }
  };

  const displayContent = activeTab === 'expanded' && expanded != null ? expanded : content;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[var(--gl-border-default)] flex-shrink-0">
        <span className="text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide">
          Pipeline YAML
        </span>
        <div className="flex items-center gap-1 ml-2">
          {(['original', 'expanded'] as ViewTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              disabled={t === 'expanded' && expanded == null}
              className={[
                'px-2 py-0.5 rounded text-xs transition-colors duration-100 disabled:opacity-40 disabled:cursor-not-allowed',
                activeTab === t
                  ? 'bg-[var(--gl-color-purple)] text-white'
                  : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)]',
              ].join(' ')}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {error && <span className="text-xs text-[var(--gl-color-red)]">{error}</span>}
          {loading && (
            <span className="text-xs text-[var(--gl-text-secondary)] flex items-center gap-1">
              <span className="inline-block w-3 h-3 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
              Expanding...
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleExpand()}
            disabled={loading || !content.trim()}
            className="text-xs px-3 py-1 rounded bg-[var(--gl-color-purple)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity duration-100"
          >
            Expand Includes
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden p-2">
        <YamlEditor
          value={displayContent}
          onChange={() => {}}
          errors={[]}
          className="h-full"
          readOnly
        />
      </div>
    </div>
  );
}
