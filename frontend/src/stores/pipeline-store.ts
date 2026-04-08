import { create } from 'zustand';
import type { Job, PipelineStatus } from '../types/pipeline';

interface PipelineState {
  status: PipelineStatus;
  runId: string | null;
  outputBuffer: string[];
  jobs: Job[];
  startRun: (runId: string) => void;
  stopRun: () => void;
  appendOutput: (data: string) => void;
  setJobs: (jobs: Job[]) => void;
  setStatus: (status: PipelineStatus) => void;
  reset: () => void;
}

const initialState = {
  status: 'idle' as PipelineStatus,
  runId: null,
  outputBuffer: [] as string[],
  jobs: [] as Job[],
};

export const usePipelineStore = create<PipelineState>((set) => ({
  ...initialState,
  startRun: (runId) => set({ status: 'running', runId }),
  stopRun: () => set({ status: 'idle', runId: null }),
  appendOutput: (data) =>
    set((state) => ({ outputBuffer: [...state.outputBuffer, data] })),
  setJobs: (jobs) => set({ jobs }),
  setStatus: (status) => set({ status }),
  reset: () => set(initialState),
}));
