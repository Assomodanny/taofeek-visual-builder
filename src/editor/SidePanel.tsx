import type { ReactNode } from 'react';
import { useEditorStore } from '../store/editorStore';
import type { PanelSide } from '../types/editor';

interface SidePanelProps {
  side: PanelSide;
  title: string;
  open: boolean;
  children: ReactNode;
}

/** Docked on wide screens, a floating drawer on narrow ones. */
export const SidePanel = ({ side, title, open, children }: SidePanelProps) => {
  const compact = useEditorStore((s) => s.compact);
  const edge = side === 'left' ? 'left-0 border-r' : 'right-0 border-l';

  return (
    <aside
      aria-label={title}
      inert={!open}
      className={`z-20 shrink-0 overflow-hidden border-zinc-200 bg-white transition-[width] duration-200 ${
        compact ? `absolute inset-y-0 shadow-xl ${edge}` : `relative ${side === 'left' ? 'border-r' : 'border-l'}`
      } ${open ? 'w-64' : 'w-0 border-0'}`}
    >
      <div className="flex h-full w-64 flex-col">{children}</div>
    </aside>
  );
};