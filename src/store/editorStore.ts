import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Device, PanelSide, Size } from '../types/editor';
import { COMPACT_QUERY, ZOOM } from '../utils/constants';
import { clamp } from '../utils/number';
import { createSafeStorage } from '../utils/storage';
import { findElement } from '../utils/tree';
import { useDocumentStore } from './documentStore';

interface EditorState {
  zoom: number;
  /** When true the canvas keeps refitting the page to the window. */
  autoFit: boolean;
  showGrid: boolean;
  device: Device;
  leftOpen: boolean;
  rightOpen: boolean;
  compact: boolean;
  selectedIds: string[];
  /** The selected element when exactly one is selected, otherwise null. */
  selectedId: string | null;
  select: (id: string | null) => void;
  selectMany: (ids: string[]) => void;
  toggleSelected: (id: string) => void;
  /** Visible size of the canvas area, used by "zoom to fit". */
  viewport: Size;
  setZoom: (zoom: number) => void;
  zoomBy: (delta: number) => void;
  zoomToFit: (contentWidth: number) => void;
  toggleGrid: () => void;
  setDevice: (device: Device) => void;
  togglePanel: (side: PanelSide) => void;
  closePanels: () => void;
  setCompact: (compact: boolean) => void;
  setViewport: (viewport: Size) => void;
}

const normalizeZoom = (zoom: number) => Math.round(clamp(zoom, ZOOM.min, ZOOM.max) * 100) / 100;

const startsCompact = typeof window !== 'undefined' && window.matchMedia(COMPACT_QUERY).matches;

const selection = (selectedIds: string[]) => ({
  selectedIds,
  selectedId: selectedIds.length === 1 ? selectedIds[0] : null,
});

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      zoom: 1,
      autoFit: true,
      showGrid: true,
      device: 'desktop',
      leftOpen: !startsCompact,
      rightOpen: !startsCompact,
      compact: startsCompact,
      selectedIds: [],
      selectedId: null,
      select: (id) => set(selection(id ? [id] : [])),
      selectMany: (ids) => set(selection(ids)),
      toggleSelected: (id) =>
        set((s) => selection(s.selectedIds.includes(id) ? s.selectedIds.filter((x) => x !== id) : [...s.selectedIds, id])),
      viewport: { width: 0, height: 0 },
      setZoom: (zoom) => set({ zoom: normalizeZoom(zoom), autoFit: false }),
      zoomBy: (delta) => set((s) => ({ zoom: normalizeZoom(s.zoom + delta), autoFit: false })),
      zoomToFit: (contentWidth) =>
        set((s) => {
          const available = s.viewport.width - 64; // canvas padding
          return available > 0 ? { zoom: normalizeZoom(Math.min(1, available / contentWidth)), autoFit: true } : s;
        }),
      toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
      setDevice: (device) => set({ device }),
      // On small screens only one drawer can be open at a time.
      togglePanel: (side) =>
        set((s) => {
          if (side === 'left') {
            const leftOpen = !s.leftOpen;
            return { leftOpen, rightOpen: s.compact && leftOpen ? false : s.rightOpen };
          }
          const rightOpen = !s.rightOpen;
          return { rightOpen, leftOpen: s.compact && rightOpen ? false : s.leftOpen };
        }),
      closePanels: () => set({ leftOpen: false, rightOpen: false }),
      setCompact: (compact) =>
        set((s) => (s.compact === compact ? s : { compact, leftOpen: !compact, rightOpen: !compact })),
      setViewport: (viewport) => set({ viewport }),
    }),
    {
      name: 'tvb:editor',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
      partialize: ({ zoom, autoFit, showGrid, device }) => ({ zoom, autoFit, showGrid, device }),
    },
  ),
);

// Undo, delete and clear can remove selected elements, so drop them from the selection.
useDocumentStore.subscribe(({ elements }, previous) => {
  if (elements === previous.elements) return;
  const { selectedIds, selectMany } = useEditorStore.getState();
  const existing = selectedIds.filter((id) => findElement(elements, id));
  if (existing.length !== selectedIds.length) selectMany(existing);
});