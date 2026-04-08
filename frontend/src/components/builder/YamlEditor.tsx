import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { yaml } from '@codemirror/lang-yaml';
import { oneDark } from '@codemirror/theme-one-dark';
import { linter, lintGutter, type Diagnostic } from '@codemirror/lint';
import { autocompletion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { keymap } from '@codemirror/view';
import { toggleComment } from '@codemirror/commands';
import { useThemeStore } from '../../stores/theme-store';
import type { ValidationIssue } from '../../types/builder';

export interface YamlEditorHandle {
  gotoLine(line: number): void;
}

interface YamlEditorProps {
  value: string;
  onChange: (value: string) => void;
  errors?: ValidationIssue[];
  className?: string;
  readOnly?: boolean;
}

const TOP_LEVEL_KEYWORDS = [
  { label: 'stages', detail: 'Define pipeline stages (list)' },
  { label: 'image', detail: 'Default Docker image for all jobs' },
  { label: 'variables', detail: 'Global CI/CD variables' },
  { label: 'cache', detail: 'Global cache configuration' },
  { label: 'before_script', detail: 'Commands to run before each job script' },
  { label: 'after_script', detail: 'Commands to run after each job script' },
  { label: 'include', detail: 'Include external YAML files' },
  { label: 'default', detail: 'Default settings applied to all jobs' },
  { label: 'workflow', detail: 'Control when a pipeline is created' },
];

const JOB_LEVEL_KEYWORDS = [
  { label: 'stage', detail: 'Assign job to a stage' },
  { label: 'script', detail: 'Shell commands to execute' },
  { label: 'before_script', detail: 'Commands to run before script' },
  { label: 'after_script', detail: 'Commands to run after script' },
  { label: 'image', detail: 'Docker image for this job' },
  { label: 'variables', detail: 'Job-level variables' },
  { label: 'cache', detail: 'Cache configuration for this job' },
  { label: 'artifacts', detail: 'Files to save after job completes' },
  { label: 'needs', detail: 'Jobs this job depends on (DAG)' },
  { label: 'rules', detail: 'Conditions to control job inclusion' },
  { label: 'when', detail: 'When to run the job (on_success, on_failure, always, manual, delayed, never)' },
  { label: 'only', detail: 'Limit job to specific branches/tags (deprecated, use rules)' },
  { label: 'except', detail: 'Exclude job from specific branches/tags (deprecated, use rules)' },
  { label: 'extends', detail: 'Reuse configuration from another job' },
  { label: 'services', detail: 'Docker services to link to the job' },
  { label: 'tags', detail: 'Runner tags to select specific runners' },
  { label: 'allow_failure', detail: 'Allow job to fail without failing the pipeline' },
  { label: 'retry', detail: 'Retry job on failure' },
  { label: 'timeout', detail: 'Job-level timeout (e.g. 1h, 30m)' },
  { label: 'parallel', detail: 'Run job multiple times in parallel' },
  { label: 'trigger', detail: 'Trigger a downstream pipeline' },
  { label: 'environment', detail: 'Deployment environment name' },
  { label: 'resource_group', detail: 'Limit concurrent job runs' },
  { label: 'release', detail: 'Create a GitLab release' },
  { label: 'dependencies', detail: 'Download artifacts from specific jobs' },
  { label: 'coverage', detail: 'Regex to extract code coverage from output' },
];

function gitlabCiCompletions(context: CompletionContext): CompletionResult | null {
  const { state, pos } = context;
  const line = state.doc.lineAt(pos);
  const lineText = line.text;
  const indentMatch = lineText.match(/^(\s*)/);
  const indent = indentMatch ? indentMatch[1].length : 0;

  // Only complete after the start of a word/key
  const wordMatch = context.matchBefore(/[\w_]*/);
  if (!wordMatch || (wordMatch.from === wordMatch.to && !context.explicit)) return null;

  if (indent === 0) {
    return {
      from: wordMatch.from,
      options: TOP_LEVEL_KEYWORDS.map((k) => ({
        label: k.label,
        detail: k.detail,
        type: 'keyword',
      })),
    };
  }

  if (indent >= 2) {
    return {
      from: wordMatch.from,
      options: JOB_LEVEL_KEYWORDS.map((k) => ({
        label: k.label,
        detail: k.detail,
        type: 'property',
      })),
    };
  }

  return null;
}

function issuesToDiagnostics(issues: ValidationIssue[], doc: EditorState['doc']): Diagnostic[] {
  return issues.map((issue) => {
    const lineNum = Math.max(1, Math.min(issue.line > 0 ? issue.line : 1, doc.lines));
    const line = doc.line(lineNum);
    return {
      from: line.from,
      to: line.to,
      severity: issue.severity === 'info' ? 'info' : issue.severity,
      message: issue.message,
      source: issue.rule,
    };
  });
}

export const YamlEditor = forwardRef<YamlEditorHandle, YamlEditorProps>(
  function YamlEditor({ value, onChange, errors = [], className, readOnly = false }, ref) {
    const editorRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const theme = useThemeStore((s) => s.theme);

    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    useImperativeHandle(ref, () => ({
      gotoLine(line: number) {
        const view = viewRef.current;
        if (!view) return;
        const doc = view.state.doc;
        const lineNum = Math.max(1, Math.min(line, doc.lines));
        const lineObj = doc.line(lineNum);
        view.dispatch({
          selection: { anchor: lineObj.from, head: lineObj.to },
          scrollIntoView: true,
        });
        view.focus();
      },
    }));

    useEffect(() => {
      if (!editorRef.current) return;

      const allIssues = errors;

      const diagnosticLinter = linter((view) => issuesToDiagnostics(allIssues, view.state.doc));

      const extensions = [
        lineNumbers(),
        highlightActiveLine(),
        yaml(),
        lintGutter(),
        diagnosticLinter,
        autocompletion({ override: [gitlabCiCompletions] }),
        keymap.of([{ key: 'Ctrl-/', run: toggleComment }]),
        EditorState.readOnly.of(readOnly),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !readOnly) {
            onChange(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-scroller': { overflow: 'auto', fontFamily: 'ui-monospace, monospace', fontSize: '13px' },
        }),
      ];

      if (isDark) {
        extensions.push(oneDark);
      } else {
        extensions.push(
          EditorView.theme({
            '&': { backgroundColor: 'var(--gl-bg-default)', color: 'var(--gl-text-primary)' },
            '.cm-gutters': { backgroundColor: 'var(--gl-bg-subtle)', borderRight: '1px solid var(--gl-border-default)', color: 'var(--gl-text-secondary)' },
            '.cm-activeLineGutter': { backgroundColor: 'var(--gl-border-default)' },
            '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--gl-color-purple) 8%, transparent)' },
          }),
        );
      }

      const state = EditorState.create({
        doc: value,
        extensions,
      });

      const view = new EditorView({ state, parent: editorRef.current });
      viewRef.current = view;

      const ro = new ResizeObserver(() => view.requestMeasure());
      ro.observe(editorRef.current);

      return () => {
        ro.disconnect();
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isDark]);

    // Sync external value changes without recreating the editor
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const current = view.state.doc.toString();
      if (current !== value) {
        view.dispatch({
          changes: { from: 0, to: current.length, insert: value },
        });
      }
    }, [value]);

    // Update diagnostics when errors change by forcing a no-op transaction to trigger re-lint
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch(view.state.update({}));
    }, [errors]);

    return (
      <div
        ref={editorRef}
        className={['h-full w-full overflow-hidden rounded border border-[var(--gl-border-default)]', className].filter(Boolean).join(' ')}
      />
    );
  }
);
