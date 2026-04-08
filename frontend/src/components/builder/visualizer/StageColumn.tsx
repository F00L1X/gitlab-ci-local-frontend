import type { GraphNode } from '../../../types/builder';
import { JobNode, NODE_WIDTH, NODE_HEIGHT } from './JobNode';

const COL_PADDING_X = 20;
const COL_PADDING_TOP = 44;
const ROW_GAP = 16;
export const COL_WIDTH = NODE_WIDTH + COL_PADDING_X * 2;
export const COL_GAP = 60;

export function jobY(rowIndex: number): number {
  return COL_PADDING_TOP + rowIndex * (NODE_HEIGHT + ROW_GAP);
}

export function columnHeight(jobCount: number): number {
  return COL_PADDING_TOP + jobCount * (NODE_HEIGHT + ROW_GAP) + 16;
}

interface StageColumnProps {
  stage: string;
  jobs: GraphNode[];
  colIndex: number;
  totalHeight: number;
  selected: string | null;
  onClickJob: (node: GraphNode) => void;
  alternate: boolean;
}

export function StageColumn({
  stage,
  jobs,
  colIndex,
  totalHeight,
  selected,
  onClickJob,
  alternate,
}: StageColumnProps) {
  const x = colIndex * (COL_WIDTH + COL_GAP);

  return (
    <g transform={`translate(${x},0)`}>
      {/* Column background */}
      <rect
        x={0}
        y={0}
        width={COL_WIDTH}
        height={totalHeight}
        rx={4}
        fill={alternate ? 'var(--gl-bg-subtle, rgba(0,0,0,0.04))' : 'var(--gl-bg-default)'}
        stroke="var(--gl-border-default)"
        strokeWidth={1}
        opacity={0.6}
      />

      {/* Stage header */}
      <text
        x={COL_WIDTH / 2}
        y={20}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={11}
        fontWeight={600}
        fill="var(--gl-text-secondary)"
        style={{ userSelect: 'none', textTransform: 'uppercase', letterSpacing: '0.05em' }}
      >
        {stage}
      </text>
      <text
        x={COL_WIDTH / 2}
        y={33}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={9}
        fill="var(--gl-text-tertiary, var(--gl-text-secondary))"
        style={{ userSelect: 'none' }}
      >
        {jobs.length} job{jobs.length !== 1 ? 's' : ''}
      </text>

      {/* Jobs */}
      {jobs.map((node) => (
        <JobNode
          key={node.name}
          node={node}
          x={COL_PADDING_X}
          y={jobY(node.y)}
          onClick={onClickJob}
          selected={selected === node.name}
        />
      ))}
    </g>
  );
}
