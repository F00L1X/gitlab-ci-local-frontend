import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { yaml } from '@codemirror/lang-yaml';
import { oneDark } from '@codemirror/theme-one-dark';
import { MergeView } from '@codemirror/merge';
import { useThemeStore } from '../../stores/theme-store';

interface DiffViewProps {
  original: string;
  modified: string;
  originalLabel?: string;
  modifiedLabel?: string;
}

export function DiffView({ original, modified, originalLabel = 'Original', modifiedLabel = 'Expanded' }: DiffViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mergeViewRef = useRef<MergeView | null>(null);
  const theme = useThemeStore((s) => s.theme);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    if (!containerRef.current) return;

    const baseTheme = EditorView.theme({
      '&': { height: '100%', fontSize: '13px' },
      '.cm-scroller': { overflow: 'auto', fontFamily: 'ui-monospace, monospace' },
    });

    const lightTheme = EditorView.theme({
      '&': { backgroundColor: 'var(--gl-bg-default)', color: 'var(--gl-text-primary)' },
      '.cm-gutters': {
        backgroundColor: 'var(--gl-bg-subtle)',
        borderRight: '1px solid var(--gl-border-default)',
        color: 'var(--gl-text-secondary)',
      },
      '.cm-activeLineGutter': { backgroundColor: 'var(--gl-border-default)' },
      '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--gl-color-purple) 8%, transparent)' },
    });

    const themeExtensions = isDark ? [oneDark] : [lightTheme];

    const mergeView = new MergeView({
      parent: containerRef.current,
      a: {
        doc: original,
        extensions: [EditorState.readOnly.of(true), yaml(), baseTheme, ...themeExtensions],
      },
      b: {
        doc: modified,
        extensions: [EditorState.readOnly.of(true), yaml(), baseTheme, ...themeExtensions],
      },
      revertControls: 'a-to-b',
      highlightChanges: true,
      gutter: true,
    });

    mergeViewRef.current = mergeView;

    return () => {
      mergeView.destroy();
      mergeViewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDark, original, modified]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Column headers */}
      <div className="flex-shrink-0 flex border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)]">
        <div className="flex-1 px-3 py-1.5 text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide border-r border-[var(--gl-border-default)]">
          {originalLabel}
        </div>
        <div className="flex-1 px-3 py-1.5 text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide">
          {modifiedLabel}
        </div>
      </div>
      <div ref={containerRef} className="flex-1 overflow-hidden [&_.cm-mergeView]:h-full [&_.cm-mergeViewEditors]:h-full [&_.cm-mergeViewEditor]:h-full" />
    </div>
  );
}
