import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Position } from '../types/dnd';
import type { ElementStyle, ElementType } from '../types/element';
import type { PageSettings, ProjectDocument } from '../types/page';
import { DEFAULT_DOCUMENT, PAGE_LIMITS } from '../utils/constants';
import { createElement } from '../utils/elementFactory';
import { clamp, isHexColor } from '../utils/number';
import { sanitizeDocument } from '../utils/sanitize';
import { resizeInTree, type SizePatch } from '../utils/resize';
import { duplicateElements, removeElements } from '../utils/selection';
import { createSafeStorage } from '../utils/storage';
import { mergeStyle, updateInTree } from '../utils/style';
import { insertElement, moveElement } from '../utils/tree';
import { useSaveStatusStore } from './saveStatusStore';

/**
 * Project content only. UI state (zoom, panels) lives in editorStore,
 * so that undo/redo never records view changes.
 */
interface DocumentState extends ProjectDocument {
  setName: (name: string) => void;
  updatePage: (patch: Partial<PageSettings>) => void;
  resetPage: () => void;
  /** Adds at `at`, or at the end of the page. Returns the new element's id. */
  addElement: (type: ElementType, at?: Position) => string;
  moveElement: (id: string, to: Position) => void;
  resizeElement: (id: string, size: SizePatch) => void;
  updateStyle: (id: string, patch: ElementStyle) => void;
  updateProps: (id: string, patch: Record<string, string | string[]>) => void;
  resetStyle: (id: string) => void;
  removeElements: (ids: string[]) => void;
  /** Returns the ids of the copies. */
  duplicateElements: (ids: string[]) => string[];
  clearElements: () => void;
}

const normalizePage = (page: PageSettings, patch: Partial<PageSettings>): PageSettings => {
  const next = { ...page, ...patch };
  for (const key of ['width', 'minHeight', 'gridSize'] as const) {
    next[key] = Math.round(clamp(next[key], PAGE_LIMITS[key].min, PAGE_LIMITS[key].max));
  }
  if (!isHexColor(next.backgroundColor)) next.backgroundColor = page.backgroundColor;
  return next;
};

const isSamePage = (a: PageSettings, b: PageSettings) =>
  (Object.keys(a) as (keyof PageSettings)[]).every((key) => a[key] === b[key]);

/** Applies a change to one element, leaving state untouched if nothing differs. */
const edit = (state: DocumentState, id: string, update: Parameters<typeof updateInTree>[2]) => {
  const elements = updateInTree(state.elements, id, update);
  return elements === state.elements ? state : { elements };
};

export const useDocumentStore = create<DocumentState>()(
  persist(
    (set) => ({
      ...DEFAULT_DOCUMENT,
      setName: (name) =>
        set((state) => {
          const next = name.trim().slice(0, 60);
          return next && next !== state.name ? { name: next } : state;
        }),
      // Returning the same state for a no-op keeps the future history free of duplicates.
      updatePage: (patch) =>
        set((state) => {
          const page = normalizePage(state.page, patch);
          return isSamePage(page, state.page) ? state : { page };
        }),
      resetPage: () =>
        set((state) => (isSamePage(state.page, DEFAULT_DOCUMENT.page) ? state : { page: DEFAULT_DOCUMENT.page })),
      addElement: (type, at) => {
        const element = createElement(type);
        set((state) => ({
          elements: insertElement(state.elements, element, at ?? { parentId: null, index: state.elements.length }),
        }));
        return element.id;
      },
      moveElement: (id, to) =>
        set((state) => {
          const elements = moveElement(state.elements, id, to);
          return elements === state.elements ? state : { elements };
        }),
      resizeElement: (id, size) =>
        set((state) => {
          const elements = resizeInTree(state.elements, id, size);
          return elements === state.elements ? state : { elements };
        }),
      updateStyle: (id, patch) =>
        set((state) => edit(state, id, (element) => ({ ...element, style: mergeStyle(element.style, patch) }))),
      updateProps: (id, patch) =>
        set((state) =>
          edit(state, id, (element) => ({ ...element, props: { ...element.props, ...patch } }) as typeof element),
        ),
      resetStyle: (id) =>
        set((state) =>
          edit(state, id, (element) => {
            const style = createElement(element.type).style;
            // Columns created inside a Columns block keep sharing their row.
            if (element.style.flex !== undefined) style.flex = '1 1 220px';
            return { ...element, style };
          }),
        ),
      removeElements: (ids) =>
        set((state) => {
          const elements = removeElements(state.elements, new Set(ids));
          return elements === state.elements ? state : { elements };
        }),
      duplicateElements: (ids) => {
        let copies: string[] = [];
        set((state) => {
          const result = duplicateElements(state.elements, new Set(ids));
          copies = result.copies;
          return result.elements === state.elements ? state : { elements: result.elements };
        });
        return copies;
      },
      clearElements: () => set((state) => (state.elements.length ? { elements: [] } : state)),
    }),
    {
      name: 'tvb:document',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage((ok) => useSaveStatusStore.getState().report(ok))),
      partialize: ({ name, page, elements }) => ({ name, page, elements }),
      merge: (persisted, current) => ({ ...current, ...sanitizeDocument(persisted) }),
    },
  ),
);