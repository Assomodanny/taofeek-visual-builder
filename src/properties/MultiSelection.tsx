import { Copy, Trash2 } from 'lucide-react';
import { deleteSelection, duplicateSelection } from '../store/selectionActions';

const button = 'flex w-full items-center justify-center gap-1.5 rounded-md border py-1.5 text-xs';

/** Shown when more than one element is selected. */
export const MultiSelection = ({ count }: { count: number }) => (
  <>
    <div className="border-b border-zinc-200 p-3">
      <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">{count} selected</h2>
      <p className="mt-1 text-[11px] text-zinc-400">Shift or Ctrl click adds or removes. Press Esc to clear.</p>
    </div>
    <div className="space-y-2 p-3">
      <button type="button" onClick={duplicateSelection} className={`${button} border-zinc-200 text-zinc-700 hover:bg-zinc-50`}>
        <Copy size={13} /> Duplicate all
      </button>
      <button type="button" onClick={deleteSelection} className={`${button} border-red-200 text-red-600 hover:bg-red-50`}>
        <Trash2 size={13} /> Delete all
      </button>
    </div>
  </>
);