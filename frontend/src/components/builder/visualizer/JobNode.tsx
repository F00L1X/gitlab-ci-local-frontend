import type { GraphNode } from '../../../types/builder';

const NODE_WIDTH = 160;
const NODE_HEIGHT = 48;
const CORNER_RADIUS = 6;

interface JobNodeProps {
  node: GraphNode;
  x: number;
  y: number;
  onClick: (node: GraphNode) => void;
  selected: boolean;
}

function whenIcon(when: string): string {
  if (when === 'manual') return '▶';
  if (when === 'never') return '⊘';
  if (when === 'always') return '∞';
  return '';
}

function nodeStrokeColor(node: GraphNode): string {
  if (node.when === 'never') return 'var(--gl-text-secondary)';
  if (node.when === 'manual') return 'var(--gl-color-orange, #fc8c00)';
  return 'var(--gl-color-blue, #1f75cb)';
}

export function JobNode({ node, x, y, onClick, selected }: JobNodeProps) {
  const stroke = nodeStrokeColor(node);
  const dimmed = node.when === 'never';
  const dashed = node.allowFailure;
  const strokeWidth = selected ? 2.5 : 1.5;
  const icon = whenIcon(node.when);

  return (
    <g
      transform={`translate(${x},${y})`}
      onClick={() => onClick(node)}
      style={{ cursor: 'pointer' }}
      opacity={dimmed ? 0.45 : 1}
    >
      <rect
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx={CORNER_RADIUS}
        ry={CORNER_RADIUS}
        fill="var(--gl-bg-default)"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      {selected && (
        <rect
          width={NODE_WIDTH}
          height={NODE_HEIGHT}
          rx={CORNER_RADIUS}
          ry={CORNER_RADIUS}
          fill={stroke}
          opacity={0.07}
        />
      )}
      {icon && (
        <text
          x={12}
          y={NODE_HEIGHT / 2 + 1}
          dominantBaseline="middle"
          fontSize={11}
          fill={stroke}
        >
          {icon}
        </text>
      )}
      <text
        x={icon ? 26 : 10}
        y={NODE_HEIGHT / 2}
        dominantBaseline="middle"
        fontSize={12}
        fontWeight={500}
        fill="var(--gl-text-primary)"
        style={{ userSelect: 'none' }}
      >
        {node.name.length > 17 ? node.name.slice(0, 16) + '…' : node.name}
      </text>
      {node.image && (
        <text
          x={10}
          y={NODE_HEIGHT - 7}
          fontSize={9}
          fill="var(--gl-text-secondary)"
          style={{ userSelect: 'none' }}
        >
          {node.image.length > 22 ? node.image.slice(0, 21) + '…' : node.image}
        </text>
      )}
    </g>
  );
}

export { NODE_WIDTH, NODE_HEIGHT };
