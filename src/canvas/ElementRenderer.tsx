import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import type { BuilderElement } from '../types/element';
import { MediaPlaceholder } from './MediaPlaceholder';

export type RootProps = HTMLAttributes<HTMLElement> & {
  ref?: Ref<never>;
  [data: `data-${string}`]: string | boolean | undefined;
};

interface ElementRendererProps {
  element: BuilderElement;
  /** Shows editor-only hints, such as outlines on empty containers. */
  editing?: boolean;
  /** Editor behaviour (selection, dragging) attached to the element's outer node. */
  rootProps?: RootProps;
  /** Rendered child elements, for containers. */
  children?: ReactNode;
}

/** Draws one element. Visual styling is inline so it can be exported later. */
export const ElementRenderer = ({ element, editing = false, rootProps = {}, children }: ElementRendererProps) => {
  // A fixed width must still shrink on narrow screens.
  const style: CSSProperties = element.style.width === undefined ? element.style : { ...element.style, maxWidth: '100%' };
  const hint = editing ? 'outline-1 outline-zinc-300 outline-dashed' : '';

  switch (element.type) {
    case 'heading':
      return (
        <h2 {...rootProps} style={style}>
          {element.props.text}
        </h2>
      );
    case 'paragraph':
      return (
        <p {...rootProps} style={style}>
          {element.props.text}
        </p>
      );
    case 'button':
      return (
        <span
          {...rootProps}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: style.textAlign === 'left' ? 'flex-start' : style.textAlign === 'right' ? 'flex-end' : 'center',
            ...style,
          }}
        >
          {element.props.text}
        </span>
      );
    case 'image':
      return element.props.src ? (
        <img {...rootProps} src={element.props.src} alt={element.props.alt} draggable={false} style={{ width: '100%', objectFit: 'cover', ...style }} />
      ) : (
        <MediaPlaceholder kind="image" label={element.props.alt} style={style} rootProps={rootProps} />
      );
    case 'video':
      return <MediaPlaceholder kind="video" label={element.props.caption} style={style} rootProps={rootProps} />;
    case 'divider': {
      // The padding makes the thin line easy to click and drag.
      const { margin, width, maxWidth, alignSelf, position, left, top, ...line } = style;
      return (
        <div {...rootProps} style={{ margin, width, maxWidth, alignSelf, position, left, top, padding: '4px 0' }}>
          <hr style={{ border: 0, ...line }} />
        </div>
      );
    }
    case 'spacer':
      return <div {...rootProps} className={hint} style={style} />;
    case 'navbar':
      return (
        <nav {...rootProps} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, ...style }}>
          <strong style={{ fontSize: '1.2em' }}>{element.props.brand}</strong>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
            {element.props.links.map((link, index) => (
              <li key={index}>{link}</li>
            ))}
          </ul>
        </nav>
      );
    case 'container':
    case 'card':
    case 'columns':
      return (
        <div {...rootProps} className={element.type !== 'card' ? hint : ''} style={style}>
          {children}
          {editing && !element.children.length && <span className="m-auto text-xs text-zinc-400">Drop components here</span>}
        </div>
      );
  }
};