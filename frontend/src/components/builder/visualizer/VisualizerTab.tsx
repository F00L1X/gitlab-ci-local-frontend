import { useState, useCallback } from 'react';
import { useBuilderStore } from '../../../stores/builder-store';
import { pipelineApi, filesApi } from '../../../lib/api-client';
import type { YamlFileEntry } from '../../../lib/api-client';
import type { PipelineGraph as PipelineGraphType, GraphNode, DryRunJob } from '../../../types/builder';
import { PipelineGraph } from './PipelineGraph';
import { ExpandedPipelineView } from '../ExpandedPipelineView';
import { VariablePreview } from '../VariablePreview';
import { DiffView } from '../DiffView';

type BottomPanel = 'expanded' | 'diff';
type ContentSource = 'editor' | 'file';

export function VisualizerTab() {
  const editorContent = useBuilderStore((s) => s.editorContent);

  const [graph, setGraph] = useState<PipelineGraphType | null>(null);
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphError, setGraphError] = useState<string | null>(null);

  const [dryRunJobs, setDryRunJobs] = useState<DryRunJob[] | null>(null);
  const [globalVars, setGlobalVars] = useState<Record<string, string>>({});
  const [dryRunLoading, setDryRunLoading] = useState(false);
  const [dryRunError, setDryRunError] = useState<string | null>(null);

  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const [expandedYaml, setExpandedYaml] = useState<string | null>(null);
  const [expandLoading, setExpandLoading] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>('expanded');

  // File picker state
  const [ciFiles, setCiFiles] = useState<YamlFileEntry[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [filesLoaded, setFilesLoaded] = useState(false);
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [contentSource, setContentSource] = useState<ContentSource>('editor');

  const loadFiles = useCallback(async () => {
    if (filesLoaded) return;
    setFilesLoading(true);
    try {
      const res = await filesApi.list();
      setCiFiles(res.files);
      setFilesLoaded(true);
    } catch {
      // Ignore
    } finally {
      setFilesLoading(false);
    }
  }, [filesLoaded]);

  const handleFileSelect = async (path: string) => {
    setSelectedFilePath(path);
    if (!path) {
      setFileContent(null);
      setContentSource('editor');
      return;
    }
    setFileLoading(true);
    try {
      const res = await filesApi.read(path);
      setFileContent(res.content);
      setContentSource('file');
    } catch {
      setFileContent(null);
      setContentSource('editor');
    } finally {
      setFileLoading(false);
    }
  };

  const activeContent = contentSource === 'file' && fileContent != null ? fileContent : editorContent;

  const loadGraph = async () => {
    if (!activeContent.trim()) return;
    setGraphLoading(true);
    setGraphError(null);
    try {
      const result = await pipelineApi.graph(activeContent);
      setGraph(result);
      if (result.errors?.length) {
        setGraphError(result.errors.join('; '));
      }
    } catch (e) {
      setGraphError(e instanceof Error ? e.message : 'Failed to build graph');
    } finally {
      setGraphLoading(false);
    }
  };

  const loadDryRun = async () => {
    if (!activeContent.trim()) return;
    setDryRunLoading(true);
    setDryRunError(null);
    try {
      const result = await pipelineApi.dryRun(activeContent);
      setDryRunJobs(result.jobs);
      setGlobalVars(result.variables);
    } catch (e) {
      setDryRunError(e instanceof Error ? e.message : 'Failed to dry-run pipeline');
    } finally {
      setDryRunLoading(false);
    }
  };

  const handleCompare = async () => {
    if (!activeContent.trim()) return;
    setExpandLoading(true);
    setExpandError(null);
    try {
      const res = await pipelineApi.expand(activeContent);
      setExpandedYaml(res.expanded);
      setBottomPanel('diff');
    } catch (e) {
      setExpandError(e instanceof Error ? e.message : 'Failed to expand pipeline');
    } finally {
      setExpandLoading(false);
    }
  };

  const handleSelectNode = useCallback((node: GraphNode | null) => {
    setSelectedNode(node);
  }, []);

  const hasContent = activeContent.trim().length > 0;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-[var(--gl-border-default)] flex-shrink-0 flex-wrap">
        <span className="text-sm font-medium text-[var(--gl-text-primary)]">Pipeline Visualizer</span>

        {/* File selector */}
        <div className="flex items-center gap-1.5">
          <select
            value={selectedFilePath}
            onFocus={() => void loadFiles()}
            onChange={(e) => void handleFileSelect(e.target.value)}
            disabled={filesLoading || fileLoading}
            className={[
              'h-7 rounded px-2 text-xs border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)]',
              'border-[var(--gl-border-default)] transition-colors duration-150',
              'disabled:opacity-50',
            ].join(' ')}
          >
            <option value="">— Editor content —</option>
            {ciFiles.map((f) => (
              <option key={f.path} value={f.path}>
                [{f.project}] {f.name}
              </option>
            ))}
          </select>
          {(filesLoading || fileLoading) && (
            <span className="inline-block w-3 h-3 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {(graphError || dryRunError || expandError) && (
            <span className="text-xs text-[var(--gl-color-red)] max-w-xs truncate">
              {graphError ?? dryRunError ?? expandError}
            </span>
          )}
          {(graphLoading || dryRunLoading || expandLoading) && (
            <span className="text-xs text-[var(--gl-text-secondary)] flex items-center gap-1">
              <span className="inline-block w-3 h-3 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
              Loading...
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleCompare()}
            disabled={expandLoading || !hasContent}
            className="text-xs px-3 py-1 rounded border border-[var(--gl-border-default)] text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] disabled:opacity-50 transition-colors duration-100"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => void loadDryRun()}
            disabled={dryRunLoading || !hasContent}
            className="text-xs px-3 py-1 rounded border border-[var(--gl-border-default)] text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] disabled:opacity-50 transition-colors duration-100"
          >
            Dry Run
          </button>
          <button
            type="button"
            onClick={() => void loadGraph()}
            disabled={graphLoading || !hasContent}
            className="text-xs px-3 py-1 rounded bg-[var(--gl-color-purple)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity duration-100"
          >
            Visualize
          </button>
        </div>
      </div>

      {/* Main content: graph (top 60%) + bottom split */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Graph area */}
        <div className="flex-shrink-0 border-b border-[var(--gl-border-default)]" style={{ height: '60%' }}>
          {!graph && !graphLoading && (
            <div className="flex h-full items-center justify-center text-sm text-[var(--gl-text-secondary)]">
              {hasContent
                ? <><strong className="mx-1 text-[var(--gl-text-primary)]">Visualize</strong> to render the pipeline DAG</>
                : 'Load a pipeline to see the dependency graph'}
            </div>
          )}
          {graphLoading && (
            <div className="flex h-full items-center justify-center">
              <span className="inline-block w-6 h-6 border-2 border-[var(--gl-color-purple)] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {graph && !graphLoading && (
            <div className="h-full flex flex-col overflow-hidden relative">
              <PipelineGraph graph={graph} onSelectNode={handleSelectNode} />
              {selectedNode && (
                <div className="absolute z-10 bottom-4 left-4 bg-[var(--gl-bg-default)] border border-[var(--gl-border-default)] rounded shadow-lg p-3 max-w-xs text-xs">
                  <div className="font-semibold text-[var(--gl-text-primary)] mb-1">{selectedNode.name}</div>
                  <div className="text-[var(--gl-text-secondary)]">Stage: {selectedNode.stage}</div>
                  {selectedNode.image && <div className="text-[var(--gl-text-secondary)]">Image: {selectedNode.image}</div>}
                  <div className="text-[var(--gl-text-secondary)]">When: {selectedNode.when}</div>
                  {selectedNode.needs.length > 0 && (
                    <div className="text-[var(--gl-text-secondary)]">Needs: {selectedNode.needs.join(', ')}</div>
                  )}
                  {selectedNode.allowFailure && (
                    <div className="text-[var(--gl-color-orange,#fc8c00)]">allow_failure: true</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom split: left panel + variable preview (right) */}
        <div className="flex flex-1 overflow-hidden" style={{ height: '40%' }}>
          <div className="flex-1 overflow-hidden border-r border-[var(--gl-border-default)] flex flex-col min-w-0">
            {/* Bottom panel tab switcher */}
            <div className="flex-shrink-0 flex items-center gap-1 px-3 py-1 border-b border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)]">
              {(['expanded', 'diff'] as BottomPanel[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setBottomPanel(p)}
                  disabled={p === 'diff' && expandedYaml == null}
                  className={[
                    'px-2 py-0.5 rounded text-xs transition-colors duration-100 disabled:opacity-40 disabled:cursor-not-allowed',
                    bottomPanel === p
                      ? 'bg-[var(--gl-color-purple)] text-white'
                      : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)]',
                  ].join(' ')}
                >
                  {p === 'expanded' ? 'Expanded' : 'Diff'}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-hidden">
              {bottomPanel === 'diff' && expandedYaml != null ? (
                <DiffView
                  original={activeContent}
                  modified={expandedYaml}
                  originalLabel="Original"
                  modifiedLabel="Expanded"
                />
              ) : (
                <ExpandedPipelineView content={activeContent} />
              )}
            </div>
          </div>
          <div className="w-96 flex-shrink-0 overflow-hidden">
            {dryRunJobs ? (
              <VariablePreview jobs={dryRunJobs} globalVariables={globalVars} />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--gl-text-secondary)] px-4 text-center">
                Click <strong className="mx-1 text-[var(--gl-text-primary)]">Dry Run</strong> to preview variables
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
