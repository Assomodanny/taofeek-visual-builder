import type { BuilderElement, ElementStyle } from '../types/element';
import type { ProjectDocument } from '../types/page';
import { isImageUrl } from './style';

/** Properties whose numbers must not get "px". */
const UNITLESS = new Set(['fontWeight', 'lineHeight', 'flex']);

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Turns a style object into CSS lines, dropping characters that could break out of a rule. */
const declarations = (style: ElementStyle): string =>
  Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => {
      const name = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      const text = typeof value === 'number' && !UNITLESS.has(key) ? `${value}px` : String(value).replace(/[<>{};\\]/g, '');
      return `  ${name}: ${text};`;
    })
    .join('\n');

const BASE_CSS = `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.5;
  color: #18181b;
  -webkit-font-smoothing: antialiased;
}
img { display: block; max-width: 100%; }
ul { list-style: none; }
hr { height: 0; color: inherit; }
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }`;

/**
 * Builds the page as HTML plus CSS. The markup mirrors ElementRenderer,
 * so an export looks like the canvas.
 */
export const buildExport = ({ page, elements }: ProjectDocument) => {
  const rules: string[] = [];
  let count = 0;

  /** Registers a CSS rule and returns its class name. */
  const addRule = (type: string, style: ElementStyle) => {
    const name = `${type}-${++count}`;
    rules.push(`.${name} {\n${declarations(style)}\n}`);
    return name;
  };

  const render = (element: BuilderElement, depth: number): string => {
    const pad = '  '.repeat(depth);
    const style: ElementStyle = { ...element.style };
    const fit: Record<string, string> = style.width === undefined ? {} : { maxWidth: '100%' };
    const own = (extra: object = {}) => addRule(element.type, { ...extra, ...style, ...fit } as ElementStyle);
    const centred = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 };

    switch (element.type) {
      case 'heading':
        return `${pad}<h2 class="${own()}">${escapeHtml(element.props.text)}</h2>`;
      case 'paragraph':
        return `${pad}<p class="${own()}">${escapeHtml(element.props.text)}</p>`;
      case 'button': {
        const justifyContent = style.textAlign === 'left' ? 'flex-start' : style.textAlign === 'right' ? 'flex-end' : 'center';
        const name = own({ display: 'inline-flex', alignItems: 'center', justifyContent });
        return `${pad}<button type="button" class="${name}">${escapeHtml(element.props.text)}</button>`;
      }
      case 'image': {
        const { src, alt } = element.props;
        if (src && isImageUrl(src)) {
          const name = own({ width: '100%', objectFit: 'cover' });
          return `${pad}<img class="${name}" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`;
        }
        const name = own({ ...centred, backgroundColor: '#f4f4f5', color: '#a1a1aa', fontSize: 12 });
        return `${pad}<div class="${name}" role="img" aria-label="${escapeHtml(alt)}">${escapeHtml(alt)}</div>`;
      }
      case 'video': {
        const name = own({ ...centred, backgroundColor: '#27272a', color: '#e4e4e7', fontSize: 12 });
        const caption = escapeHtml(element.props.caption);
        return `${pad}<div class="${name}" role="img" aria-label="${caption}">&#9654; ${caption}</div>`;
      }
      case 'divider': {
        const { margin, width, alignSelf, position, left, top, ...line } = style;
        const name = addRule('divider', { margin, width, alignSelf, position, left, top, padding: '4px 0', ...fit } as ElementStyle);
        const lineName = addRule('divider-line', { border: 0, ...line } as ElementStyle);
        return `${pad}<div class="${name}"><hr class="${lineName}"></div>`;
      }
      case 'spacer':
        return `${pad}<div class="${own()}" aria-hidden="true"></div>`;
      case 'navbar': {
        const name = own({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 });
        const brand = addRule('brand', { fontSize: '1.2em', fontWeight: 700 });
        const menu = addRule('menu', { display: 'flex', flexWrap: 'wrap', gap: 20 });
        const links = element.props.links.map((link) => `${pad}    <li>${escapeHtml(link)}</li>`).join('\n');
        return `${pad}<nav class="${name}">\n${pad}  <strong class="${brand}">${escapeHtml(element.props.brand)}</strong>\n${pad}  <ul class="${menu}">\n${links}\n${pad}  </ul>\n${pad}</nav>`;
      }
      case 'container':
      case 'card':
      case 'columns': {
        const name = own();
        const inner = element.children.map((child) => render(child, depth + 1)).join('\n');
        return `${pad}<div class="${name}">${inner ? `\n${inner}\n${pad}` : ''}</div>`;
      }
    }
  };

  const body = elements.map((element) => render(element, 2)).join('\n');
  const pageCss = `body { background-color: ${page.backgroundColor}; }
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: ${page.width}px;
  min-height: ${page.minHeight}px;
  margin: 0 auto;
  padding: 24px;
}`;

  return { body, css: [BASE_CSS, pageCss, ...rules].join('\n\n') + '\n' };
};

const documentHtml = (title: string, head: string, body: string) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
${head}
</head>
<body>
  <main class="page">
${body}
  </main>
</body>
</html>
`;

export const exportProject = (project: ProjectDocument) => {
  const { body, css } = buildExport(project);
  return {
    /** Links to styles.css. */
    html: documentHtml(project.name, '  <link rel="stylesheet" href="styles.css">', body),
    css,
    /** Everything in one file, also used by preview. */
    single: documentHtml(project.name, `<style>\n${css}</style>`, body),
  };
};