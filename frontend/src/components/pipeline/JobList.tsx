import type { Job } from '../../types/pipeline';
import { JobCard } from './JobCard';

interface JobListProps {
  jobs: Job[];
}

export function JobList({ jobs }: JobListProps) {
  if (jobs.length === 0) {
    return (
      <div className="flex items-center justify-center h-16 text-xs text-[var(--gl-text-secondary)]">
        Load a CI file to see jobs
      </div>
    );
  }

  const byStage = jobs.reduce<Record<string, Job[]>>((acc, job) => {
    const stage = job.stage || 'default';
    if (!acc[stage]) acc[stage] = [];
    acc[stage].push(job);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-3 p-3">
      {Object.entries(byStage).map(([stage, stageJobs]) => (
        <div key={stage}>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--gl-text-secondary)] mb-1.5">
            {stage}
          </h3>
          <div className="flex flex-col gap-1">
            {stageJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
