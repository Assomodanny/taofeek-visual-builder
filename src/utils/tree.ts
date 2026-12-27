import type { BuilderElement, ElementType } from '../types/element';
import type { Position } from '../types/dnd';

/** Pure helpers for the element tree. Unchanged input is returned as is, so history stays clean. */

export const isContainerType = (type: ElementType) => type === 'container' || type === 'card' || type === 'columns';

export const findElement = (list: BuilderElement[], id: string): BuilderElement | undefined => {
  for (const element of list) {
    if (element.id === id) return element;
    const found = findElement(element.children, id);
    if (found) return found;
  }
  return undefined;
};

const findPosition = (list: BuilderElement[], id: string, parentId: string | null = null): Position | undefined => {
  for (const [index, element] of list.entries()) {
    if (element.id === id) return { parentId, index };
    const found = findPosition(element.children, id, element.id);
    if (found) return found;
  }
  return undefined;
};

const removeElement = (list: BuilderElement[], id: string): BuilderElement[] =>
  list
    .filter((element) => element.id !== id)
    .map((element) => ({ ...element, children: removeElement(element.children, id) }));

export const insertElement = (list: BuilderElement[], element: BuilderElement, at: Position): BuilderElement[] => {
  if (at.parentId === null) return [...list.slice(0, at.index), element, ...list.slice(at.index)];
  return list.map((item) => ({
    ...item,
    children:
      item.id === at.parentId
        ? [...item.children.slice(0, at.index), element, ...item.children.slice(at.index)]
        : insertElement(item.children, element, at),
  }));
};

export const moveElement = (list: BuilderElement[], id: string, to: Position): BuilderElement[] => {
  const element = findElement(list, id);
  const from = findPosition(list, id);
  if (!element || !from) return list;
  // An element cannot be dropped inside itself.
  if (to.parentId !== null && (to.parentId === id || findElement(element.children, to.parentId))) return list;

  let { index } = to;
  if (from.parentId === to.parentId) {
    // Removing the element first shifts everything after it back by one.
    if (from.index < index) index -= 1;
    if (from.index === index) return list;
  }
  return insertElement(removeElement(list, id), element, { parentId: to.parentId, index });
};