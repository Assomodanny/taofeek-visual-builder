import type { BuilderElement } from './element';

export interface PageSettings {
  /** Desktop canvas width in px. */
  width: number;
  /** Minimum canvas height in px. */
  minHeight: number;
  backgroundColor: string;
  /** Grid cell size in px. */
  gridSize: number;
}

/** The saved project. Undo/redo (Stage 6) tracks exactly this data. */
export interface ProjectDocument {
  name: string;
  page: PageSettings;
  elements: BuilderElement[];
}    