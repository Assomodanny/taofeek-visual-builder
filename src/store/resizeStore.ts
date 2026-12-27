import { create } from 'zustand';
import type { SizePatch } from '../utils/resize';

/**
 * The size being dragged right now. It is only written to the document
 * on release, so one resize becomes one undo step.
 */
interface ResizeState {
  draft: { id: string; size: SizePatch } | null;
  setDraft: (draft: ResizeState['draft']) => void;
}

export const useResizeStore = create<ResizeState>()((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}));