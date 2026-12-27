import type { Device } from '../types/editor';
import type { PageSettings, ProjectDocument } from '../types/page';

export const ZOOM = { min: 0.25, max: 2, step: 0.1 } as const;

export const PAGE_LIMITS = {
  width: { min: 960, max: 1920 },
  minHeight: { min: 400, max: 6000 },
  gridSize: { min: 4, max: 64 },
} as const;

/** Fixed widths for the responsive views; desktop uses the page width. */
export const DEVICE_WIDTHS: Record<Exclude<Device, 'desktop'>, number> = {
  tablet: 768,
  mobile: 390,
};

export const DEFAULT_PAGE: PageSettings = {
  width: 1200,
  minHeight: 800,
  backgroundColor: '#ffffff',
  gridSize: 16,
};

export const DEFAULT_DOCUMENT: ProjectDocument = {
  name: 'Untitled project',
  page: DEFAULT_PAGE,
  elements: [],
};

/** Below this window width the side panels float over the canvas. */
export const COMPACT_QUERY = '(max-width: 1023px)';