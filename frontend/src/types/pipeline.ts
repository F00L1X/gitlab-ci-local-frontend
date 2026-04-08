export type PipelineStatus = 'idle' | 'running' | 'success' | 'failed';

export interface Stage {
  name: string;
  jobs: Job[];
}

export interface Job {
  id: string;
  name: string;
  stage: string;
  status: PipelineStatus;
  allowFailure?: boolean;
}

export interface Pipeline {
  id: string;
  status: PipelineStatus;
  stages: Stage[];
  startedAt?: string;
  finishedAt?: string;
}
