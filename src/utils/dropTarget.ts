import type { BuilderElement } from '../types/element';
import type { DropTarget, IndicatorRect } from '../types/dnd';
import { isContainerType } from './tree';

export interface Point {
  x: number;
  y: number;
}

const nodeFor = (id: string) => document.querySelector<HTMLElement>(`[data-el-id="${id}"]`);

const contains = (rect: DOMRect, { x, y }: Point) =>
  x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

const distance = (rect: DOMRect, { x, y }: Point) =>
  Math.hypot(Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom));

const insideBox = (rect: DOMRect): IndicatorRect => ({
  kind: 'box',
  left: rect.left,
  top: rect.top,
  width: rect.width,
  height: rect.height,
});

/** A line before or after `rect`: vertical for side-by-side items, otherwise horizontal. */
const lineBeside = (rect: DOMRect, after: boolean, sideBySide: boolean): IndicatorRect =>
  sideBySide
    ? { kind: 'line', left: (after ? rect.right : rect.left) - 2, top: rect.top, width: 4, height: rect.height }
    : { kind: 'line', left: rect.left, top: (after ? rect.bottom : rect.top) - 2, width: rect.width, height: 4 };

/** Works out where a drop at `point` would land, using the rendered positions. */
export const getDropTarget = (
  point: Point,
  artboard: HTMLElement,
  elements: BuilderElement[],
  draggedId: string | null,
): DropTarget | null => {
  const page = artboard.getBoundingClientRect();
  if (!contains(page, point)) return null;

  const search = (list: BuilderElement[], parent: BuilderElement | null): DropTarget => {
    const parentId = parent?.id ?? null;
    const items = list.flatMap((element, index) => {
      const node = nodeFor(element.id);
      return node ? [{ element, index, rect: node.getBoundingClientRect() }] : [];
    });

    if (!items.length) {
      const node = parent && nodeFor(parent.id);
      const indicator: IndicatorRect = node
        ? insideBox(node.getBoundingClientRect())
        : { kind: 'line', left: page.left + 16, top: page.top + 16, width: page.width - 32, height: 4 };
      return { parentId, index: 0, indicator };
    }

    const isColumns = parent?.type === 'columns';
    const hit =
      items.find((item) => contains(item.rect, point)) ??
      // Columns only take drops inside a column, so pick the closest one.
      (isColumns ? [...items].sort((a, b) => distance(a.rect, point) - distance(b.rect, point))[0] : undefined);

    if (hit) {
      const { element, rect, index } = hit;
      const edge = Math.min(12, rect.height / 4);
      const nearEdge = point.y < rect.top + edge || point.y > rect.bottom - edge;
      if (isContainerType(element.type) && element.id !== draggedId && (isColumns || !nearEdge)) {
        return search(element.children, element);
      }
      const after = point.y > rect.top + rect.height / 2;
      return { parentId, index: index + (after ? 1 : 0), indicator: lineBeside(rect, after, false) };
    }

    // In a gap: insert before the first item that starts below the pointer.
    const next = items.find((item) => point.y < item.rect.top + item.rect.height / 2);
    const anchor = next ?? items[items.length - 1];
    return {
      parentId,
      index: next ? next.index : list.length,
      indicator: lineBeside(anchor.rect, !next, false),
    };
  };

  return search(elements, null);
};