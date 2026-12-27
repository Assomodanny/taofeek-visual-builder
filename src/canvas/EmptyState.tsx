import { LayoutTemplate } from 'lucide-react';

export const EmptyState = () => (
  <div className="absolute inset-x-8 top-8 flex flex-col items-center rounded-xl border border-dashed border-zinc-300 bg-white/90 px-6 py-16 text-center">
    <LayoutTemplate size={28} strokeWidth={1.5} className="text-zinc-400" />
    <p className="mt-3 text-sm font-semibold text-zinc-800">Your page is empty</p>
    <p className="mt-1 text-xs text-zinc-500">Click a component on the left to add it.</p>
  </div>
);