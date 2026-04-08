import { useCallback, useState } from 'react';
import { YamlEditor } from './YamlEditor';
import { ValidationResults } from './ValidationResults';
import { EditorToolbar } from './EditorToolbar';
import { TemplateCatalog } from './templates/TemplateCatalog';
import { SnippetLibrary } from './snippets/SnippetLibrary';
import { useBuilderStore } from '../../stores/builder-store';
import { useValidationStore } from '../../stores/validation-store';
import { useValidation } from '../../hooks/use-validation';
import { useTemplates } from '../../hooks/use-templates';
import { useNavStore } from '../../stores/nav-store';

export function BuilderTab() {
  const editorContent = useBuilderStore((s) => s.editorContent);
  const setEditorContent = useBuilderStore((s) => s.setEditorContent);
  const errors = useValidationStore((s) => s.errors);
  const warnings = useValidationStore((s) => s.warnings);
  const info = useValidationStore((s) => s.info);
  const requestView = useNavStore((s) => s.requestView);

  useValidation(editorContent);
  const { templates } = useTemplates();

  const allIssues = [...errors, ...warnings, ...info];
  const totalIssues = allIssues.length;

  const handleInsertTemplate = useCallback((content: string, name: string) => {
    if (!editorContent.trim()) {
      setEditorContent(content);
    } else {
      setEditorContent(`${editorContent}\n\n# --- Template: ${name} ---\n${content}`);
    }
  }, [editorContent, setEditorContent]);

  const handleInsertSnippet = useCallback((content: string) => {
    if (!editorContent.trim()) {
      setEditorContent(content);
    } else {
      setEditorContent(`${editorContent}\n\n${content}`);
    }
  }, [editorContent, setEditorContent]);

  const handleCopy = () => {
    void navigator.clipboard.writeText(editorContent);
  };

  const handleDownload = () => {
    const blob = new Blob([editorContent], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '.gitlab-ci.yml';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFormat = () => {
    // Basic YAML formatting: normalize line endings and trim trailing whitespace per line
    const formatted = editorContent
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    setEditorContent(formatted + '\n');
  };

  const handleClear = () => {
    setEditorContent('');
  };

  const handleRunInPipeline = () => {
    requestView('pipeline');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Three-panel layout */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left panel: Template catalog */}
        <div className="w-64 flex-shrink-0 border-r border-[var(--gl-border-default)] overflow-hidden flex flex-col">
          <div className="flex flex-col h-full overflow-hidden">
            {/* Template/Snippet tabs */}
            <LeftPanelTabs
              editorContent={editorContent}
              onInsertTemplate={handleInsertTemplate}
              onInsertSnippet={handleInsertSnippet}
            />
          </div>
        </div>

        {/* Center panel: Editor */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <EditorToolbar
            content={editorContent}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onFormat={handleFormat}
            onClear={handleClear}
            onRunInPipeline={handleRunInPipeline}
          />
          <div className="flex-1 overflow-hidden p-3 relative">
            {!editorContent.trim() && (
              <div className="absolute inset-3 flex items-center justify-center pointer-events-none z-10">
                <span className="text-sm text-[var(--gl-text-secondary)] opacity-60 select-none">
                  Browse templates or start writing your pipeline
                </span>
              </div>
            )}
            <YamlEditor
              value={editorContent}
              onChange={setEditorContent}
              errors={allIssues}
              className="h-full"
            />
          </div>
        </div>

        {/* Right panel: Validation results */}
        <div className="w-72 flex-shrink-0 border-l border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] flex flex-col overflow-hidden">
          <ValidationResults
            errors={errors}
            warnings={warnings}
            info={info}
            onClickIssue={() => {}}
          />
        </div>
      </div>

      {/* Status bar */}
      <div className="flex-shrink-0 flex items-center gap-3 px-3 py-1 border-t border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-xs text-[var(--gl-text-secondary)]">
        <span>{templates.length} template{templates.length !== 1 ? 's' : ''}</span>
        <span className="w-px h-3 bg-[var(--gl-border-default)]" />
        {totalIssues === 0 && editorContent.trim() ? (
          <span className="text-[var(--gl-color-green)]">Valid</span>
        ) : totalIssues > 0 ? (
          <span className={errors.length > 0 ? 'text-[var(--gl-color-red)]' : 'text-[var(--gl-color-orange)]'}>
            {errors.length > 0 && `${errors.length} error${errors.length !== 1 ? 's' : ''}`}
            {errors.length > 0 && warnings.length > 0 && ', '}
            {warnings.length > 0 && `${warnings.length} warning${warnings.length !== 1 ? 's' : ''}`}
          </span>
        ) : (
          <span>No content</span>
        )}
        <span className="ml-auto">
          {editorContent.trim() ? `${editorContent.split('\n').length} lines` : ''}
        </span>
      </div>
    </div>
  );
}

interface LeftPanelTabsProps {
  editorContent: string;
  onInsertTemplate: (content: string, name: string) => void;
  onInsertSnippet: (content: string) => void;
}

function LeftPanelTabs({ editorContent, onInsertTemplate, onInsertSnippet }: LeftPanelTabsProps) {
  const [tab, setTab] = useState<'templates' | 'snippets'>('templates');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 flex border-b border-[var(--gl-border-default)]">
        {(['templates', 'snippets'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={[
              'flex-1 py-2 text-xs font-medium transition-colors duration-100',
              tab === t
                ? 'text-[var(--gl-color-purple)] border-b-2 border-[var(--gl-color-purple)]'
                : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] border-b-2 border-transparent',
            ].join(' ')}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-hidden">
        {tab === 'templates' ? (
          <TemplateCatalog onInsert={onInsertTemplate} />
        ) : (
          <SnippetLibrary currentContent={editorContent} onInsert={onInsertSnippet} />
        )}
      </div>
    </div>
  );
}
