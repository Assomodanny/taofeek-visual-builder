import type { BuilderElement } from '../types/element';
import { createElement } from './elementFactory';

/** Copies an element and everything inside it, giving each copy a new id. */
const clone = (element: BuilderElement): BuilderElement =>
  ({
    ...structuredClone(element),
    id: createElement(element.type).id,
    children: element.children.map(clone),
  }) as BuilderElement;

export const removeElements = (list: BuilderElement[], ids: Set<string>): BuilderElement[] => {
  let changed = false;
  const next = list.flatMap((element): BuilderElement[] => {
    if (ids.has(element.id)) {
      changed = true;
      return [];
    }
    const children = removeElements(element.children, ids);
    if (children === element.children) return [element];
    changed = true;
    return [{ ...element, children } as BuilderElement];
  });
  return changed ? next : list;
};

/**
 * Places a copy after each selected element. A selected element is copied with its
 * contents, so anything selected inside it is not copied a second time.
 */
export const duplicateElements = (list: BuilderElement[], ids: Set<string>) => {
  const copies: string[] = [];
  const walk = (items: BuilderElement[]): BuilderElement[] => {
    let changed = false;
    const next = items.flatMap((element): BuilderElement[] => {
      if (ids.has(element.id)) {
        const copy = clone(element);
        copies.push(copy.id);
        changed = true;
        return [element, copy];
      }
      const children = walk(element.children);
      if (children === element.children) return [element];
      changed = true;
      return [{ ...element, children } as BuilderElement];
    });
    return changed ? next : items;
  };
  return { elements: walk(list), copies };
};