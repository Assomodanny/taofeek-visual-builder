import type { BuilderElement, ElementStyle } from '../types/element';

/** CSS order: top, right, bottom, left. */
export type Sides = [number, number, number, number];

/** Reads a padding or margin value such as 8 or '12px 24px' into four numbers. */
export const parseSides = (value: string | number | undefined): Sides => {
  if (value === undefined) return [0, 0, 0, 0];
  const [top = 0, right = top, bottom = top, left = right] = String(value)
    .trim()
    .split(/\s+/)
    .map((part) => parseFloat(part) || 0);
  return [top, right, bottom, left];
};

export const formatSides = (sides: Sides): string => sides.map((side) => `${side}px`).join(' ');

/** Merges a patch into a style. A value of `undefined` removes that property. */
export const mergeStyle = (style: ElementStyle, patch: ElementStyle): ElementStyle => {
  const next: Record<string, unknown> = { ...style, ...patch };
  for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key];
  return next as ElementStyle;
};

/**
 * Replaces one element anywhere in the tree. Returns the original list when
 * nothing changed, so history gets no duplicates.
 */
export const updateInTree = (
  list: BuilderElement[],
  id: string,
  update: (element: BuilderElement) => BuilderElement,
): BuilderElement[] => {
  let changed = false;
  const next = list.map((element) => {
    if (element.id === id) {
      const updated = update(element);
      if (JSON.stringify(updated) === JSON.stringify(element)) return element;
      changed = true;
      return updated;
    }
    const children = updateInTree(element.children, id, update);
    if (children === element.children) return element;
    changed = true;
    return { ...element, children } as BuilderElement;
  });
  return changed ? next : list;
};

/** Only web addresses and embedded images are accepted as picture sources. */
export const isImageUrl = (value: string): boolean => /^(https?:\/\/|data:image\/)/i.test(value);