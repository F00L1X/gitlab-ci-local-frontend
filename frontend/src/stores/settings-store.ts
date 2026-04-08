import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CliOptions } from '../types/cli-options';
import { DEFAULT_CLI_OPTIONS } from '../lib/cli-option-definitions';

interface SettingsState {
  options: CliOptions;
  setOption: <K extends keyof CliOptions>(key: K, value: CliOptions[K]) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      options: { ...DEFAULT_CLI_OPTIONS },
      setOption: (key, value) =>
        set((state) => ({ options: { ...state.options, [key]: value } })),
      resetToDefaults: () => set({ options: { ...DEFAULT_CLI_OPTIONS } }),
    }),
    {
      name: 'gitlab-ci-local-settings',
    },
  ),
);
