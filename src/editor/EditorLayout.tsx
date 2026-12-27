import { DndContext, DragOverlay } from '@dnd-kit/core';
import { useEffect } from 'react';
import { Canvas } from '../canvas/Canvas';
import { DropIndicator } from '../canvas/DropIndicator';
import { useBuilderDnd } from '../hooks/useBuilderDnd';
import { useEditorShortcuts } from '../hooks/useEditorShortcuts';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { PropertiesPanel } from '../properties/PropertiesPanel';
import { ComponentSidebar } from '../sidebar/ComponentSidebar';
import { useEditorStore } from '../store/editorStore';
import { COMPACT_QUERY } from '../utils/constants';
import { DragPreview } from './DragPreview';
import { SidePanel } from './SidePanel';
import { Toolbar } from './Toolbar';

export const EditorLayout = () => {
  useEditorShortcuts();
  const dnd = useBuilderDnd();
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const { compact, leftOpen, rightOpen, setCompact, closePanels } = useEditorStore();

  useEffect(() => setCompact(isCompact), [isCompact, setCompact]);

  return (
    // Auto-scroll is handled in useBuilderDnd, which only scrolls the canvas.
    <DndContext {...dnd} autoScroll={false}>
      <div className="flex h-full flex-col bg-zinc-100 font-sans text-zinc-900">
        <Toolbar />
        <div className="relative flex min-h-0 flex-1">
          <SidePanel side="left" title="Components" open={leftOpen}>
            <ComponentSidebar />
          </SidePanel>
          <Canvas />
          {compact && (leftOpen || rightOpen) && (
            <button
              type="button"
              aria-label="Close panel"
              onClick={closePanels}
              className="absolute inset-0 z-10 bg-zinc-900/20"
            />
          )}
          <SidePanel side="right" title="Properties" open={rightOpen}>
            <PropertiesPanel />
          </SidePanel>
        </div>
      </div>
      <DropIndicator />
      <DragOverlay dropAnimation={null} style={{ pointerEvents: 'none', width: 'auto', height: 'auto' }}>
        <DragPreview />
      </DragOverlay>
    </DndContext>
  );
};