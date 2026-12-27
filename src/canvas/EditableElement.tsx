import { useDraggable } from '@dnd-kit/core';
import { CATALOG } from '../sidebar/catalog';
import { useEditorStore } from '../store/editorStore';
import { useResizeStore } from '../store/resizeStore';
import type { DragData } from '../types/dnd';
import type { BuilderElement } from '../types/element';
import { resizeStyle } from '../utils/resize';
import { ElementRenderer } from './ElementRenderer';

/** An element on the canvas: selectable and draggable. */
export const EditableElement = ({ element, inColumns = false }: { element: BuilderElement; inColumns?: boolean }) => {
  const draft = useResizeStore((s) => (s.draft?.id === element.id ? s.draft.size : null));
  // While a handle is being dragged, show the new size before it is saved.
  const shown = draft ? ({ ...element, style: resizeStyle(element, draft, inColumns) } as BuilderElement) : element;
  const selected = useEditorStore((s) => s.selectedIds.includes(element.id));
  const toggleSelected = useEditorStore((s) => s.toggleSelected);
  const select = useEditorStore((s) => s.select);
  const data: DragData = { source: 'canvas', id: element.id, type: element.type };
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: element.id, data });

  // Only the innermost element under the pointer should react, not its parents.
  const ownListeners = Object.fromEntries(
    Object.entries(listeners ?? {}).map(([name, handler]) => [
      name,
      (event: React.SyntheticEvent) => {
        event.stopPropagation();
        handler(event);
      },
    ]),
  );

  return (
    <ElementRenderer
      element={shown}
      editing
      rootProps={{
        ref: setNodeRef,
        ...ownListeners,
        onClick: (event) => {
          event.stopPropagation();
          if (event.shiftKey || event.ctrlKey || event.metaKey) toggleSelected(element.id);
          else select(element.id);
        },
        'data-el-id': element.id,
        'data-label': CATALOG.find((item) => item.type === element.type)?.label,
        'data-selected': selected || undefined,
        'data-dragging': isDragging || undefined,
      }}
    >
      {element.children.map((child) => (
        <EditableElement key={child.id} element={child} inColumns={element.type === 'columns'} />
      ))}
    </ElementRenderer>
  );
};