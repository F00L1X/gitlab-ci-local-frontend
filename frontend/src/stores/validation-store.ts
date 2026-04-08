import { create } from 'zustand';
import type { ValidationIssue } from '../types/builder';

interface ValidationState {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
  isValidating: boolean;
  setResults: (results: { errors: ValidationIssue[]; warnings: ValidationIssue[]; info: ValidationIssue[] }) => void;
  clearResults: () => void;
  setValidating: (isValidating: boolean) => void;
}

export const useValidationStore = create<ValidationState>((set) => ({
  errors: [],
  warnings: [],
  info: [],
  isValidating: false,
  setResults: ({ errors, warnings, info }) => set({ errors, warnings, info }),
  clearResults: () => set({ errors: [], warnings: [], info: [] }),
  setValidating: (isValidating) => set({ isValidating }),
}));
