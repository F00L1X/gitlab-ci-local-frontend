import { useState } from 'react';
import type { TemplateCategory, Template } from '../../../types/builder';

interface TemplateCategoriesProps {
  categories: TemplateCategory[];
  selectedTemplate: Template | null;
  onSelect: (template: Template) => void;
  searchQuery: string;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={['transition-transform duration-150', open ? 'rotate-90' : ''].join(' ')}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

interface CategorySectionProps {
  category: TemplateCategory;
  selectedTemplate: Template | null;
  onSelect: (template: Template) => void;
  searchQuery: string;
}

function CategorySection({ category, selectedTemplate, onSelect, searchQuery }: CategorySectionProps) {
  const [open, setOpen] = useState(true);

  const filtered = searchQuery
    ? category.templates.filter((t) =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : category.templates;

  if (filtered.length === 0) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-1.5 px-2 py-1.5 text-left hover:bg-[var(--gl-bg-subtle)] transition-colors duration-100 group"
      >
        <span className="text-[var(--gl-text-secondary)] flex-shrink-0">
          <ChevronIcon open={open} />
        </span>
        <span className="text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide flex-1 truncate">
          {category.name}
        </span>
        <span className="text-xs text-[var(--gl-text-secondary)] bg-[var(--gl-bg-subtle)] group-hover:bg-[var(--gl-border-default)] px-1.5 py-0.5 rounded-full flex-shrink-0 transition-colors duration-100">
          {filtered.length}
        </span>
      </button>

      {open && (
        <div className="pb-1">
          {filtered.map((template) => {
            const isSelected = selectedTemplate?.key === template.key;
            return (
              <button
                key={template.key}
                type="button"
                onClick={() => onSelect(template)}
                className={[
                  'w-full text-left px-3 py-1.5 text-xs transition-colors duration-100 truncate',
                  isSelected
                    ? 'bg-[var(--gl-color-purple)]/10 text-[var(--gl-color-purple)] font-medium border-l-2 border-[var(--gl-color-purple)]'
                    : 'text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] border-l-2 border-transparent',
                ].join(' ')}
              >
                {template.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TemplateCategories({ categories, selectedTemplate, onSelect, searchQuery }: TemplateCategoriesProps) {
  if (categories.length === 0) {
    return (
      <div className="px-3 py-4 text-xs text-[var(--gl-text-secondary)] text-center">
        No templates available.
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {categories.map((category) => (
        <CategorySection
          key={category.name}
          category={category}
          selectedTemplate={selectedTemplate}
          onSelect={onSelect}
          searchQuery={searchQuery}
        />
      ))}
    </div>
  );
}
