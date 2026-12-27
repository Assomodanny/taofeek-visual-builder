import type { BuilderElement, ElementPropsMap, ElementStyle, ElementType } from '../types/element';

interface Blueprint<T extends ElementType> {
  props: ElementPropsMap[T];
  style: ElementStyle;
  children?: () => BuilderElement[];
}

const createId = () => `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const stack: ElementStyle = { display: 'flex', flexDirection: 'column', gap: 12 };

/** A column is a container that shares its row and wraps on narrow screens. */
const column = (): BuilderElement => {
  const element = createElement('container');
  return { ...element, style: { ...element.style, flex: '1 1 220px' } };
};

/** Default content and styling for each component. */
const BLUEPRINTS: { [T in ElementType]: Blueprint<T> } = {
  heading: {
    props: { text: 'Your heading' },
    style: { fontSize: 36, fontWeight: 700, lineHeight: 1.2, color: '#18181b' },
  },
  paragraph: {
    props: { text: 'Write something about your product, your work or your idea. This is a paragraph.' },
    style: { fontSize: 16, lineHeight: 1.6, color: '#52525b' },
  },
  button: {
    props: { text: 'Get started' },
    style: {
      alignSelf: 'flex-start',
      padding: '12px 24px',
      backgroundColor: '#4f46e5',
      color: '#ffffff',
      fontSize: 14,
      fontWeight: 600,
      borderRadius: 8,
    },
  },
  image: { props: { src: '', alt: 'Image' }, style: { height: 240, borderRadius: 8 } },
  video: { props: { caption: 'Video placeholder' }, style: { height: 320, borderRadius: 8 } },
  container: {
    props: {},
    style: { ...stack, padding: 16, minHeight: 80 },
  },
  card: {
    props: {},
    style: { ...stack, padding: 24, backgroundColor: '#ffffff', border: '1px solid #e4e4e7', borderRadius: 12 },
    children: () => {
      const title = createElement('heading');
      return [
        { ...title, props: { text: 'Card title' }, style: { ...title.style, fontSize: 22 } } as BuilderElement,
        createElement('paragraph'),
        createElement('button'),
      ];
    },
  },
  divider: { props: {}, style: { borderTop: '1px solid #d4d4d8', margin: '8px 0' } },
  spacer: { props: {}, style: { height: 48 } },
  navbar: {
    props: { brand: 'Brand', links: ['Home', 'About', 'Contact'] },
    style: { padding: '16px 24px', backgroundColor: '#18181b', color: '#ffffff', fontSize: 14 },
  },
  columns: {
    props: {}, 
      style: { display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 },
    children: () => [column(), column(), column()],
  },
};

export function createElement(type: ElementType): BuilderElement {
  const { props, style, children } = BLUEPRINTS[type];
  return {
    id: createId(),
    type,
    props: structuredClone(props),
    style: { ...style },
    children: children?.() ?? [],
  } as BuilderElement;
}

export const isElementType = (value: unknown): value is ElementType =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(BLUEPRINTS, value);