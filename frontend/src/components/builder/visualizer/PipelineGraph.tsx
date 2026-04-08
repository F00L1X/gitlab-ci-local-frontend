import { useRef, useState, useCallback, useEffect } from 'react';
import type { GraphNode, GraphEdge, PipelineGraph as PipelineGraphType } from '../../../types/builder';
import { StageColumn, COL_WIDTH, COL_GAP, jobY, columnHeight } from './StageColumn';
import { NODE_WIDTH, NODE_HEIGHT } from './JobNode';

interface Props {
  graph: PipelineGraphType;
  onSelectNode?: (node: GraphNode | null) => void;
}

const ARROW_COLOR_STAGE = 'var(--gl-border-default)';
const ARROW_COLOR_NEEDS = 'var(--gl-color-blue, #1f75cb)';

function edgePath(
  fromX: number, fromY: number,
  toX: number, toY: number,
): string {
  const midX = (fromX + toX) / 2;
  return `M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX} ${toY}`;
}

export function PipelineGraph({ graph, onSelectNode }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 16, y: 16 });
  const [zoom, setZoom] = useState(1);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const nodeMap = new Map<string, GraphNode>(graph.nodes.map((n) => [n.name, n]));

  // Compute column heights
  const stageJobCount: Record<string, number> = {};
  for (const n of graph.nodes) {
    stageJobCount[n.stage] = (stageJobCount[n.stage] ?? 0) + 1;
  }
  const maxJobs = Math.max(1, ...Object.values(stageJobCount));
  const totalHeight = columnHeight(maxJobs);


  function nodeCenter(node: GraphNode): { x: number; y: number } {
    const colX = node.x * (COL_WIDTH + COL_GAP);
    return {
      x: colX + 20 + NODE_WIDTH / 2,
      y: jobY(node.y) + NODE_HEIGHT / 2,
    };
  }

  const handleClickNode = useCallback(
    (node: GraphNode) => {
      const next = selected === node.name ? null : node.name;
      setSelected(next);
      onSelectNode?.(next ? node : null);
    },
    [selected, onSelectNode],
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as SVGElement).closest('g[data-job]')) return;
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  };
  const handleMouseUp = () => { dragging.current = false; };

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.min(2, Math.max(0.3, z - e.deltaY * 0.001)));
  }, []);

  useEffect(() => {
    const el = svgRef.current?.parentElement;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  // Render edges
  const edgeElements = graph.edges
    .filter((e: GraphEdge) => e.type === 'needs')
    .map((e: GraphEdge, i: number) => {
      const from = nodeMap.get(e.from);
      const to = nodeMap.get(e.to);
      if (!from || !to) return null;
      const fc = nodeCenter(from);
      const tc = nodeCenter(to);
      const isNeeds = e.type === 'needs';
      return (
        <path
          key={i}
          d={edgePath(fc.x + NODE_WIDTH / 2, fc.y, tc.x - NODE_WIDTH / 2, tc.y)}
          fill="none"
          stroke={isNeeds ? ARROW_COLOR_NEEDS : ARROW_COLOR_STAGE}
          strokeWidth={isNeeds ? 2 : 1}
          strokeDasharray={isNeeds ? undefined : '4 3'}
          opacity={0.6}
          markerEnd={`url(#arrow-${isNeeds ? 'needs' : 'stage'})`}
        />
      );
    });

  const stageJobsMap: Record<string, GraphNode[]> = {};
  for (const n of graph.nodes) {
    if (!stageJobsMap[n.stage]) stageJobsMap[n.stage] = [];
    stageJobsMap[n.stage].push(n);
  }

  return (
    <div
      className="w-full h-full overflow-hidden relative"
      style={{ cursor: dragging.current ? 'grabbing' : 'grab' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <defs>
          <marker id="arrow-needs" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill={ARROW_COLOR_NEEDS} />
          </marker>
          <marker id="arrow-stage" markerWidth="6" markerHeight="6" refX="5" refY="2.5" orient="auto">
            <path d="M0,0 L0,5 L6,2.5 z" fill={ARROW_COLOR_STAGE} opacity={0.6} />
          </marker>
        </defs>
        <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
          {/* Stage columns */}
          {graph.stages.map((stage, i) => (
            <StageColumn
              key={stage}
              stage={stage}
              jobs={stageJobsMap[stage] ?? []}
              colIndex={i}
              totalHeight={totalHeight}
              selected={selected}
              onClickJob={handleClickNode}
              alternate={i % 2 === 1}
            />
          ))}

          {/* Edges */}
          {edgeElements}
        </g>
      </svg>

      {/* Zoom controls */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
          className="w-7 h-7 rounded bg-[var(--gl-bg-default)] border border-[var(--gl-border-default)] text-[var(--gl-text-primary)] text-sm hover:bg-[var(--gl-bg-subtle)] flex items-center justify-center"
        >+</button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}
          className="w-7 h-7 rounded bg-[var(--gl-bg-default)] border border-[var(--gl-border-default)] text-[var(--gl-text-primary)] text-sm hover:bg-[var(--gl-bg-subtle)] flex items-center justify-center"
        >-</button>
        <button
          type="button"
          onClick={() => { setZoom(1); setPan({ x: 16, y: 16 }); }}
          className="w-7 h-7 rounded bg-[var(--gl-bg-default)] border border-[var(--gl-border-default)] text-[var(--gl-text-secondary)] text-xs hover:bg-[var(--gl-bg-subtle)] flex items-center justify-center"
          title="Reset view"
        >⊙</button>
      </div>

      {/* Node count hint */}
      <div className="absolute top-2 left-2 text-xs text-[var(--gl-text-secondary)] pointer-events-none">
        {graph.nodes.length} jobs · {graph.stages.length} stages
      </div>
    </div>
  );
}

