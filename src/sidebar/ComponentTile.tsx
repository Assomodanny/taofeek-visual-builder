import { useDraggable } from '@dnd-kit/core';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import type { DragData } from '../types/dnd';
import type { CatalogItem } from './catalog';

/** Drag onto the page, or click to add at the end. */
export const ComponentTile = ({ item: { type, icon: Icon, label } }: { item: CatalogItem }) => {
  const addElement = useDocumentStore((s) => s.addElement);
  const data: DragData = { source: 'library', type };
  const { setNodeRef, listeners } = useDraggable({ id: `library-${type}`, data });

  const add = () => {
    const id = addElement(type);
    const { compact, closePanels, select } = useEditorStore.getState();
    select(id);
    if (compact) closePanels();
    requestAnimationFrame(() => document.querySelector(`[data-el-id="${id}"]`)?.scrollIntoView({ block: 'nearest' }));
  };

  return (
    <li>
      <button
        ref={setNodeRef}
        {...listeners}
        type="button"
        onClick={add}
        title={`Add ${label}`}
        className="flex w-full cursor-grab flex-col items-center gap-1.5 rounded-lg border border-zinc-200 bg-white py-3 text-zinc-600 transition select-none hover:border-accent hover:text-accent hover:shadow-sm"
      >
        <Icon size={18} strokeWidth={1.5} />
        <span className="text-[11px] font-medium">{label}</span>
      </button>
    </li>
  );
};