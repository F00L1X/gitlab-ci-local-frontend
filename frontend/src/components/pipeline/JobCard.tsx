import { Badge } from '../shared/Badge';
import type { Job } from '../../types/pipeline';

interface JobCardProps {
  job: Job;
}

const statusVariant = {
  idle: 'idle',
  running: 'running',
  success: 'success',
  failed: 'failed',
} as const;

export function JobCard({ job }: JobCardProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] hover:border-[var(--gl-text-secondary)] transition-colors duration-150">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm text-[var(--gl-text-primary)] truncate">{job.name}</span>
        <Badge variant="idle" label={job.stage} className="text-[10px] shrink-0" />
      </div>
      <Badge variant={statusVariant[job.status]} label={job.status} />
    </div>
  );
}
