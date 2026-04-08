import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Variable } from '../types/variables';

interface VariablesState {
  variables: Variable[];
  setVariables: (variables: Variable[]) => void;
}

export const useVariablesStore = create<VariablesState>()(
  persist(
    (set) => ({
      variables: [],
      setVariables: (variables) => set({ variables }),
    }),
    { name: 'gcl-variables' },
  ),
);
