import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Snippet {
  id: string;
  name: string;
  content: string;
  createdAt: string;
}

interface SnippetState {
  snippets: Snippet[];
  addSnippet: (name: string, content: string) => void;
  removeSnippet: (id: string) => void;
  updateSnippet: (id: string, updates: Partial<Pick<Snippet, 'name' | 'content'>>) => void;
}

export const useSnippetStore = create<SnippetState>()(
  persist(
    (set) => ({
      snippets: [],
      addSnippet: (name, content) =>
        set((state) => ({
          snippets: [
            ...state.snippets,
            { id: crypto.randomUUID(), name, content, createdAt: new Date().toISOString() },
          ],
        })),
      removeSnippet: (id) =>
        set((state) => ({ snippets: state.snippets.filter((s) => s.id !== id) })),
      updateSnippet: (id, updates) =>
        set((state) => ({
          snippets: state.snippets.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),
    }),
    { name: 'gcl-snippets' },
  ),
);
