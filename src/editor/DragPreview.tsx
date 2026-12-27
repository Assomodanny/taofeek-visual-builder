import { CATALOG } from '../sidebar/catalog';
import { useDndStore } from '../store/dndStore';

/** The small chip that follows the pointer while dragging. */
export const DragPreview = () => {
  const active = useDndStore((s) => s.active);
  const item = CATALOG.find((entry) => entry.type === active?.type);
  if (!item) return null;
  const Icon = item.icon;

  return (
    <div className="flex w-max items-center gap-2 rounded-lg border border-accent bg-white px-3 py-2 text-xs font-medium text-accent shadow-lg">
      <Icon size={14} />
      {item.label}
    </div>
  );
};