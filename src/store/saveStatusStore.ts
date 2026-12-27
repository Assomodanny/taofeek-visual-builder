import { create } from 'zustand';

interface SaveStatusState {
  failed: boolean;
  report: (ok: boolean) => void;
}

export const useSaveStatusStore = create<SaveStatusState>()((set) => ({
  failed: false,
  report: (ok) => set({ failed: !ok }),
}));