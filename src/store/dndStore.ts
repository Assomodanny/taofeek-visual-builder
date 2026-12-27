import { create } from 'zustand';
import type { DragData, DropTarget } from '../types/dnd';

/** Temporary drag state. Never saved, never part of undo history. */
interface DndState {
  active: DragData | null;
  target: DropTarget | null;
  start: (active: DragData) => void;
  setTarget: (target: DropTarget | null) => void;
  reset: () => void;
}

export const useDndStore = create<DndState>()((set) => ({
  active: null,
  target: null,
  start: (active) => set({ active, target: null }),
  setTarget: (target) => set({ target }),
  reset: () => set({ active: null, target: null }),
}));