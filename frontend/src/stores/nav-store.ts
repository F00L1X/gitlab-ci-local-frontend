import { create } from 'zustand';
import type { SidebarView } from '../components/layout/Sidebar';

interface NavState {
  requestedView: SidebarView | null;
  requestView: (view: SidebarView) => void;
  clearRequest: () => void;
}

export const useNavStore = create<NavState>((set) => ({
  requestedView: null,
  requestView: (requestedView) => set({ requestedView }),
  clearRequest: () => set({ requestedView: null }),
}));
