import type { ElementType } from './element';

/** What is being dragged: a new component from the sidebar, or one already on the page. */
export type DragData = { source: 'library'; type: ElementType } | { source: 'canvas'; id: string; type: ElementType };

/** A place in the element tree. `parentId: null` means the page itself. */
export interface Position {
  parentId: string | null;
  index: number;
}

/** Screen rectangle used to draw the drop indicator. */
export interface IndicatorRect {
  kind: 'line' | 'box';
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DropTarget extends Position {
  indicator: IndicatorRect;
}