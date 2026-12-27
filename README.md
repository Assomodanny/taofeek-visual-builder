# Taofeek Visual Builder

A drag-and-drop visual page builder that runs entirely in the browser. There is no backend; your work is saved in `localStorage`.

## Features

- Drag components onto the canvas, then move and rearrange them
- Heading, paragraph, button, image, video placeholder, container, card, divider, spacer, navigation bar and columns
- Resize with handles or exact width and height values
- Edit content, colours, typography, spacing, corners, alignment and position
- Undo and redo
- Duplicate, delete, multi-select and clear canvas
- Desktop, tablet and mobile widths, zoom and grid
- Preview, and export to HTML and CSS

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Zustand, dnd-kit and Lucide React.

## Getting started

Requires Node 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |
| `npm run build:single` | Build one self-contained HTML file in `dist-single/` |

## Keyboard shortcuts

On Mac, use Cmd instead of Ctrl.

| Keys | Action |
| --- | --- |
| Ctrl + Z | Undo |
| Ctrl + Y or Ctrl + Shift + Z | Redo |
| Ctrl + D | Duplicate |
| Delete or Backspace | Delete |
| Shift or Ctrl + click | Select several elements |
| Shift while resizing | Snap to grid |
| Ctrl + plus / minus / 0 | Zoom in / out / reset |
| Ctrl + mouse wheel | Zoom |
| G | Show or hide grid |
| [ and ] | Show or hide the side panels |
| Esc | Deselect |

## Project structure

```
src/
  canvas/       page area, element rendering, resize handles
  components/   shared UI controls
  editor/       layout, toolbar, preview and export dialogs
  hooks/        drag and drop, shortcuts, zoom, sizing
  properties/   right-hand properties panel
  sidebar/      component library
  store/        Zustand stores, including undo and redo
  types/        shared TypeScript types
  utils/        tree operations, history, export, storage
```

## Known limitations

- Buttons have no link setting, and navigation links are plain text
- Images are added by URL only
- Resize handles are on the right, bottom and corner only
- Multi-select needs a keyboard, and dragging moves one element at a time
- Undo history resets when the page is refreshed