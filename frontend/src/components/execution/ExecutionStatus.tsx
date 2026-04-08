import { Badge } from '../shared/Badge';
import type { PipelineStatus } from '../../types/pipeline';

interface ExecutionStatusProps {
  status: PipelineStatus;
}

const statusConfig: Record<
  PipelineStatus,
  { variant: 'idle' | 'running' | 'success' | 'failed'; label: string }
> = {
  idle: { variant: 'idle', label: 'Idle' },
  running: { variant: 'running', label: 'Running' },
  success: { variant: 'success', label: 'Passed' },
  failed: { variant: 'failed', label: 'Failed' },
};

export function ExecutionStatus({ status }: ExecutionStatusProps) {
  const { variant, label } = statusConfig[status];
  return <Badge variant={variant} label={label} />;
}
