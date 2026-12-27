import type { CSSProperties } from 'react';

/** Every component the builder can place on a page. */
export type ElementType =
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'image'
  | 'video'
  | 'container'
  | 'card'
  | 'divider'
  | 'spacer'
  | 'navbar'
  | 'columns';

export type ComponentCategory = 'Basic' | 'Media' | 'Layout';

/** The CSS properties an element can carry. Numbers are px. */
export type ElementStyle = Pick<
  CSSProperties,
  | 'width'
  | 'height'
  | 'minHeight'
  | 'padding'
  | 'margin'
  | 'backgroundColor'
  | 'color'
  | 'fontSize'
  | 'fontWeight'
  | 'lineHeight'
  | 'textAlign'
  | 'border'
  | 'borderTop'
  | 'borderRadius'
  | 'display'
  | 'flexDirection'
  | 'flexWrap'
  | 'flex'
  | 'gap'
  | 'alignSelf'
  | 'position'
  | 'left'
  | 'top'
>;

/** Content settings specific to each component. */
export interface ElementPropsMap {
  heading: { text: string };
  paragraph: { text: string };
  button: { text: string };
  image: { src: string; alt: string };
  video: { caption: string };
  container: Record<string, never>;
  card: Record<string, never>;
  divider: Record<string, never>;
  spacer: Record<string, never>;
  navbar: { brand: string; links: string[] };
  columns: Record<string, never>;
}

/** A discriminated union: checking `type` narrows `props`. */
export type BuilderElement = {
  [T in ElementType]: {
    id: string;
    type: T;
    props: ElementPropsMap[T];
    style: ElementStyle;
    children: BuilderElement[];
  };
}[ElementType];