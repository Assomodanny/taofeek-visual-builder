import { useRef, type PointerEvent } from 'react';
import { useElementBox } from '../hooks/useElementBox';
import { useDndStore } from '../store/dndStore';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import { useResizeStore } from '../store/resizeStore';
import { clamp } from '../utils/number';
import { getLimits, type SizePatch } from '../utils/resize';
import { findElement } from '../utils/tree';

type Handle = 'right' | 'bottom' | 'corner';

const HANDLES: { id: Handle; label: string; cursor: string; x: number; y: number }[] = [
  { id: 'right', label: 'Resize width', cursor: 'ew-resize', x: 1, y: 0.5 },
  { id: 'bottom', label: 'Resize height', cursor: 'ns-resize', x: 0.5, y: 1 },
  { id: 'corner', label: 'Resize width and height', cursor: 'nwse-resize', x: 1, y: 1 },
];

interface Start {
  handle: Handle;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Handles around the selected element. Drag to resize, double-click to reset. */
export const ResizeHandles = () => {
  const selectedId = useEditorStore((s) => s.selectedId);
  const zoom = useEditorStore((s) => s.zoom);
  const elements = useDocumentStore((s) => s.elements);
  const resizeElement = useDocumentStore((s) => s.resizeElement);
  const dragging = useDndStore((s) => s.active !== null);
  const { draft, setDraft } = useResizeStore();
  const box = useElementBox(selectedId);
  const start = useRef<Start | null>(null);

  const element = selectedId ? findElement(elements, selectedId) : undefined;
  if (!element || !box || dragging) return null;

  const heightLimits = getLimits(element.type, 'height');
  const widthLimits = getLimits(element.type, 'width')!;

  const sizeFor = (event: PointerEvent): SizePatch | null => {
    const from = start.current;
    if (!from) return null;
    // Shift snaps to the grid.
    const grid = event.shiftKey ? useDocumentStore.getState().page.gridSize : 1;
    const snap = (value: number) => Math.round(value / grid) * grid;
    const dx = (event.clientX - from.x) / zoom;
    const dy = (event.clientY - from.y) / zoom;
    const size: SizePatch = {};
    if (from.handle !== 'bottom' && dx !== 0) {
      size.width = clamp(snap(from.width + dx), widthLimits.min, Math.min(widthLimits.max, box.maxWidth));
    }
    if (from.handle !== 'right' && dy !== 0 && heightLimits) {
      size.height = clamp(snap(from.height + dy), heightLimits.min, heightLimits.max);
    }
    return size;
  };

  const finish = (commit: boolean) => {
    const current = useResizeStore.getState().draft;
    if (commit && current) resizeElement(current.id, current.size);
    start.current = null;
    setDraft(null);
  };

  const handleSize = 10 / zoom; // constant size on screen at any zoom

  return (
    <div className="pointer-events-none absolute z-30" style={box} onClick={(e) => e.stopPropagation()}>
      {HANDLES.filter((h) => heightLimits || h.id === 'right').map((handle) => (
        <button
          key={handle.id}
          type="button"
          aria-label={handle.label}
          title={`${handle.label} (Shift snaps to grid, double-click resets)`}
          className="pointer-events-auto absolute touch-none rounded-sm border-accent bg-white"
          style={{
            width: handleSize,
            height: handleSize,
            borderWidth: 2 / zoom,
            borderStyle: 'solid',
            cursor: handle.cursor,
            left: `calc(${handle.x * 100}% - ${handleSize / 2}px)`,
            top: `calc(${handle.y * 100}% - ${handleSize / 2}px)`,
          }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = { handle: handle.id, x: event.clientX, y: event.clientY, width: box.width, height: box.height };
          }}
          onPointerMove={(event) => {
            const size = sizeFor(event);
            if (size) setDraft({ id: element.id, size });
          }}
          onPointerUp={() => finish(true)}
          onPointerCancel={() => finish(false)}
          onDoubleClick={() =>
            resizeElement(element.id, {
              ...(handle.id !== 'bottom' && { width: null }),
              ...(handle.id !== 'right' && { height: null }),
            })
          }
        />
      ))}
      {draft && (
        <span
          className="absolute top-full left-1/2 origin-top -translate-x-1/2 rounded bg-zinc-900 px-2 py-1 text-[11px] whitespace-nowrap text-white"
          style={{ marginTop: 8 / zoom, scale: 1 / zoom }}
        >
          {Math.round(box.width)} × {Math.round(box.height)}
        </span>
      )}
    </div>
  );
};