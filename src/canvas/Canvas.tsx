import { useEffect, useRef, useState } from 'react';
import { useCanvasWidth } from '../hooks/useCanvasWidth';
import { useElementSize } from '../hooks/useElementSize';
import { useWheelZoom } from '../hooks/useWheelZoom';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import type { Size } from '../types/editor';
import { EditableElement } from './EditableElement';
import { EmptyState } from './EmptyState';
import { GridOverlay } from './GridOverlay';
import { ResizeHandles } from './ResizeHandles';

export const Canvas = () => {
  const scroller = useRef<HTMLElement>(null);
  const { zoom, autoFit, showGrid, viewport, setViewport, zoomToFit, select } = useEditorStore();
  const page = useDocumentStore((s) => s.page);
  const elements = useDocumentStore((s) => s.elements);
  const width = useCanvasWidth();
  const artboard = useRef<HTMLDivElement>(null);
  const [artboardSize, setArtboardSize] = useState<Size>({ width: 0, height: 0 });
  // The page grows with its content; `minHeight` is only the starting height.
  const height = Math.max(page.minHeight, artboardSize.height);

  useElementSize(scroller, setViewport);
  useWheelZoom(scroller);
  useElementSize(artboard, setArtboardSize);

  useEffect(() => {
    if (autoFit) zoomToFit(width);
  }, [autoFit, width, viewport.width, zoomToFit]);

  return (
    <main ref={scroller} aria-label="Canvas" onClick={() => select(null)} className="scroll-thin min-w-0 flex-1 overflow-auto [scrollbar-gutter:stable]">
      <div className="mx-auto w-max p-8">
        <p className="mb-2 text-[11px] font-medium text-zinc-500">
          Page · {width} × {Math.round(height)}
        </p>
        {/* The outer box takes the scaled size, so scrollbars stay accurate at any zoom. */}
        <div style={{ width: width * zoom, height: height * zoom }}>
          <div
            ref={artboard}
            data-testid="artboard"
            data-artboard
            className="relative origin-top-left shadow-[0_1px_3px_rgb(0_0_0/0.08),0_8px_32px_rgb(0_0_0/0.06)] ring-1 ring-zinc-200"
            style={{
              width,
              minHeight: page.minHeight,
              backgroundColor: page.backgroundColor,
              transform: `scale(${zoom})`,
            }}
          >
            {elements.length ? (
              <div data-root className="flex flex-col gap-4 p-6">
                {elements.map((element) => (
                  <EditableElement key={element.id} element={element} />
                ))}
              </div>
            ) : (
              <EmptyState />
            )}
            {showGrid && <GridOverlay size={page.gridSize} />}
            <ResizeHandles />
          </div>
        </div>
      </div>
    </main>
  );
};