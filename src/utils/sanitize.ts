import type { BuilderElement, ElementStyle } from '../types/element';
import type { ProjectDocument } from '../types/page';
import { DEFAULT_DOCUMENT, PAGE_LIMITS } from './constants';
import { createElement, isElementType } from './elementFactory';
import { clamp, isHexColor } from './number';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const sanitizeElements = (raw: unknown): BuilderElement[] => {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): BuilderElement[] => {
    if (!isRecord(item) || !isElementType(item.type)) return [];
    const base = createElement(item.type);

    const props: Record<string, unknown> = { ...base.props };
    const saved = isRecord(item.props) ? item.props : {};
    for (const key of Object.keys(props)) {
      const value = saved[key];
      if (Array.isArray(props[key])) {
        if (Array.isArray(value)) props[key] = value.filter((v) => typeof v === 'string');
      } else if (typeof value === typeof props[key]) props[key] = value;
    }

    const style = isRecord(item.style)
      ? Object.fromEntries(Object.entries(item.style).filter(([, v]) => typeof v === 'string' || typeof v === 'number'))
      : base.style;

    return [
      {
        id: typeof item.id === 'string' ? item.id : base.id,
        type: item.type,
        props,
        style: style as ElementStyle,
        children: sanitizeElements(item.children),
      } as BuilderElement,
    ];
  });
};

/** Saved data may be old or hand-edited, so validate every field on load. */
export const sanitizeDocument = (raw: unknown): ProjectDocument => {
  const data = (raw ?? {}) as Partial<ProjectDocument>;
  const page = (data.page ?? {}) as Partial<ProjectDocument['page']>;
  const fallback = DEFAULT_DOCUMENT.page;

  const num = (key: keyof typeof PAGE_LIMITS): number => {
    const value = page[key];
    const { min, max } = PAGE_LIMITS[key];
    return typeof value === 'number' && Number.isFinite(value) ? clamp(value, min, max) : fallback[key];
  };

  return {
    name: typeof data.name === 'string' && data.name.trim() ? data.name : DEFAULT_DOCUMENT.name,
    page: {
      width: num('width'),
      minHeight: num('minHeight'),
      gridSize: num('gridSize'),
      backgroundColor:
        typeof page.backgroundColor === 'string' && isHexColor(page.backgroundColor)
          ? page.backgroundColor
          : fallback.backgroundColor,
    },
    elements: sanitizeElements(data.elements),
  };
};