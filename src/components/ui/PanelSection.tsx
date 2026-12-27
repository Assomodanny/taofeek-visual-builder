import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export const PanelSection = ({ title, children }: { title: string; children: ReactNode }) => {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b border-zinc-200">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
      >
        {title}
        <ChevronDown size={14} className={`text-zinc-400 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </section>
  );
};