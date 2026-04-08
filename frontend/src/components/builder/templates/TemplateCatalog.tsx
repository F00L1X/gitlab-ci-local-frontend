import { useTemplateStore } from '../../../stores/template-store';
import { TemplateCategories } from './TemplateCategories';
import { TemplateCard } from './TemplateCard';
import type { Template } from '../../../types/builder';

interface TemplateCatalogProps {
  onInsert: (content: string, name: string) => void;
}

export function TemplateCatalog({ onInsert }: TemplateCatalogProps) {
  const categories = useTemplateStore((s) => s.categories);
  const templates = useTemplateStore((s) => s.templates);
  const selectedTemplate = useTemplateStore((s) => s.selectedTemplate);
  const setSelectedTemplate = useTemplateStore((s) => s.setSelectedTemplate);
  const loading = useTemplateStore((s) => s.loading);
  const searchQuery = useTemplateStore((s) => s.searchQuery);
  const setSearchQuery = useTemplateStore((s) => s.setSearchQuery);

  const handleSelect = (template: Template) => {
    setSelectedTemplate(selectedTemplate?.key === template.key ? null : template);
  };

  const totalCount = templates.length;

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[var(--gl-bg-default)]">
      {/* Header */}
      <div className="flex-shrink-0 px-3 pt-3 pb-2 border-b border-[var(--gl-border-default)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--gl-text-primary)] uppercase tracking-wide">Templates</span>
          {loading && (
            <span className="inline-block w-3 h-3 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
          )}
          {!loading && (
            <span className="text-xs text-[var(--gl-text-secondary)]">{totalCount}</span>
          )}
        </div>
        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-2 top-1/2 -translate-y-1/2 text-[var(--gl-text-secondary)] pointer-events-none"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full h-7 pl-6 pr-2.5 text-xs rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-primary)] placeholder:text-[var(--gl-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)] transition-colors duration-150"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] transition-colors duration-100"
              aria-label="Clear search"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Template list */}
      <div className="flex-1 overflow-y-auto">
        {loading && categories.length === 0 ? (
          <div className="flex flex-col gap-1.5 p-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 rounded bg-[var(--gl-border-default)] animate-pulse" />
            ))}
          </div>
        ) : (
          <TemplateCategories
            categories={categories}
            selectedTemplate={selectedTemplate}
            onSelect={handleSelect}
            searchQuery={searchQuery}
          />
        )}
      </div>

      {/* Selected template card */}
      {selectedTemplate && (
        <div className="flex-shrink-0 border-t border-[var(--gl-border-default)] p-2">
          <TemplateCard template={selectedTemplate} onInsert={onInsert} />
        </div>
      )}
    </div>
  );
}
