import { create } from 'zustand';
import type { Template, TemplateCategory } from '../types/builder';

interface TemplateState {
  categories: TemplateCategory[];
  templates: Template[];
  selectedTemplate: Template | null;
  loading: boolean;
  searchQuery: string;
  setCategories: (categories: TemplateCategory[]) => void;
  setTemplates: (templates: Template[]) => void;
  setSelectedTemplate: (template: Template | null) => void;
  setSearchQuery: (query: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useTemplateStore = create<TemplateState>((set) => ({
  categories: [],
  templates: [],
  selectedTemplate: null,
  loading: false,
  searchQuery: '',
  setCategories: (categories) => set({ categories }),
  setTemplates: (templates) => set({ templates }),
  setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setLoading: (loading) => set({ loading }),
}));
