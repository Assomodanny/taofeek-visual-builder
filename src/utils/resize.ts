import type { BuilderElement, ElementStyle, ElementType } from '../types/element';
import { createElement } from './elementFactory';
import { clamp } from './number';

export type Dimension = 'width' | 'height';

/** A number sets a size in px; `null` returns that side to automatic. */
export type SizePatch = Partial<Record<Dimension, number | null>>;

interface Range {
  min: number;
  max: number;
}

const WIDTH: Range = { min: 40, max: 1920 };

/** Height limits per component. `null` means the height cannot be changed. */
const HEIGHT: Record<ElementType, Range | null> = {
  heading: { min: 24, max: 600 },
  paragraph: { min: 24, max: 1000 },
  button: { min: 28, max: 200 },
  image: { min: 40, max: 1200 },
  video: { min: 80, max: 1200 },
  container: { min: 40, max: 2000 },
  card: { min: 40, max: 2000 },
  columns: { min: 40, max: 2000 },
  navbar: { min: 48, max: 240 },
  spacer: { min: 8, max: 400 },
  divider: null,
};

export const getLimits = (type: ElementType, dimension: Dimension): Range | null =>
  dimension === 'width' ? WIDTH : HEIGHT[type];

/** Media and spacers have a fixed height. Everything else may grow to fit its content. */
export const heightKey = (type: ElementType): 'height' | 'minHeight' =>
  type === 'image' || type === 'video' || type === 'spacer' ? 'height' : 'minHeight';

export const resizeStyle = (element: BuilderElement, patch: SizePatch, inColumns: boolean): ElementStyle => {
  const style: ElementStyle = { ...element.style };
  const defaults = createElement(element.type).style;

  if (patch.width !== undefined) {
    if (patch.width === null) delete style.width;
    else style.width = Math.round(clamp(patch.width, WIDTH.min, WIDTH.max));
    // A column normally shares its row; a fixed width has to switch that off.
    if (inColumns) style.flex = patch.width === null ? '1 1 220px' : '0 0 auto';
  }

  const range = HEIGHT[element.type];
  if (patch.height !== undefined && range) {
    const key = heightKey(element.type);
    if (patch.height !== null) style[key] = Math.round(clamp(patch.height, range.min, range.max));
    else if (defaults[key] !== undefined) style[key] = defaults[key];
    else delete style[key];
  }
  return style;
};

const isSameStyle = (a: ElementStyle, b: ElementStyle) => JSON.stringify(a) === JSON.stringify(b);

/** Returns the original list when nothing changed, so history gets no duplicates. */
export const resizeInTree = (
  list: BuilderElement[],
  id: string,
  patch: SizePatch,
  inColumns = false,
): BuilderElement[] => {
  let changed = false;
  const next = list.map((element): BuilderElement => {
    if (element.id === id) {
      const style = resizeStyle(element, patch, inColumns);
      if (isSameStyle(style, element.style)) return element;
      changed = true;
      return { ...element, style };
    }
    const children = resizeInTree(element.children, id, patch, element.type === 'columns');
    if (children === element.children) return element;
    changed = true;
    return { ...element, children };
  });
  return changed ? next : list;
};