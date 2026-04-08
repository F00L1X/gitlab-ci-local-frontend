import { create } from 'zustand';

type BuilderTab = 'validator' | 'builder' | 'visualizer';

interface BuilderState {
  activeTab: BuilderTab;
  editorContent: string;
  setActiveTab: (tab: BuilderTab) => void;
  setEditorContent: (content: string) => void;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  activeTab: 'validator',
  editorContent: '',
  setActiveTab: (activeTab) => set({ activeTab }),
  setEditorContent: (editorContent) => set({ editorContent }),
}));
