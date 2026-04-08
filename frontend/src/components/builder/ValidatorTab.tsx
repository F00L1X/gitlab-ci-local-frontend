import { useRef } from 'react';
import { YamlEditor, type YamlEditorHandle } from './YamlEditor';
import { ValidationResults } from './ValidationResults';
import { useBuilderStore } from '../../stores/builder-store';
import { useValidationStore } from '../../stores/validation-store';
import { useValidation } from '../../hooks/use-validation';

export function ValidatorTab() {
  const editorContent = useBuilderStore((s) => s.editorContent);
  const setEditorContent = useBuilderStore((s) => s.setEditorContent);
  const errors = useValidationStore((s) => s.errors);
  const warnings = useValidationStore((s) => s.warnings);
  const info = useValidationStore((s) => s.info);
  const isValidating = useValidationStore((s) => s.isValidating);
  const { validate } = useValidation(editorContent);
  const editorRef = useRef<YamlEditorHandle>(null);

  const allIssues = [...errors, ...warnings, ...info];
  const totalIssues = allIssues.length;

  const handleClickIssue = (line: number) => {
    if (line > 0) {
      editorRef.current?.gotoLine(line);
    }
  };

  const handleApplyFix = (newContent: string) => {
    setEditorContent(newContent);
  };

  return (
    <div className="flex flex-col h-full gap-0">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-[var(--gl-border-default)] flex-shrink-0">
        <span className="text-sm font-medium text-[var(--gl-text-primary)]">YAML Validator</span>
        <div className="ml-auto flex items-center gap-2">
          {isValidating && (
            <span className="text-xs text-[var(--gl-text-secondary)] flex items-center gap-1">
              <span className="inline-block w-3 h-3 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
              Validating...
            </span>
          )}
          {!isValidating && totalIssues > 0 && (
            <span className="text-xs text-[var(--gl-color-red)]">
              {errors.length > 0 ? `${errors.length} error${errors.length !== 1 ? 's' : ''}` : ''}
              {errors.length > 0 && warnings.length > 0 ? ', ' : ''}
              {warnings.length > 0 ? `${warnings.length} warning${warnings.length !== 1 ? 's' : ''}` : ''}
            </span>
          )}
          {!isValidating && totalIssues === 0 && editorContent.trim() && (
            <span className="text-xs text-[var(--gl-color-green)]">Valid</span>
          )}
          <button
            type="button"
            onClick={() => void validate()}
            disabled={isValidating}
            className="text-xs px-3 py-1 rounded bg-[var(--gl-color-purple)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity duration-100"
          >
            Validate
          </button>
        </div>
      </div>

      {/* Editor + Results split */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className="flex-1 overflow-hidden p-3 relative">
          {!editorContent.trim() && (
            <div className="absolute inset-3 flex items-center justify-center pointer-events-none z-10">
              <span className="text-sm text-[var(--gl-text-secondary)] opacity-60 select-none">
                Paste or load a .gitlab-ci.yml to validate
              </span>
            </div>
          )}
          <YamlEditor
            ref={editorRef}
            value={editorContent}
            onChange={setEditorContent}
            errors={allIssues}
            className="h-full"
          />
        </div>

        {/* Validation results panel */}
        <div className="w-80 flex-shrink-0 border-l border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] flex flex-col overflow-hidden">
          <ValidationResults
            errors={errors}
            warnings={warnings}
            info={info}
            onClickIssue={handleClickIssue}
            onApplyFix={handleApplyFix}
            editorContent={editorContent}
          />
        </div>
      </div>
    </div>
  );
}
