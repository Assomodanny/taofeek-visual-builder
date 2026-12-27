import { RotateCcw, Trash2 } from 'lucide-react';
import { useCallback } from 'react';
import { ColorField } from '../components/ui/ColorField';
import { NumberField } from '../components/ui/NumberField';
import { PanelSection } from '../components/ui/PanelSection';
import { useDocumentStore } from '../store/documentStore';
import { PAGE_LIMITS } from '../utils/constants';

export const PageProperties = () => {
  const { page, elements, updatePage, resetPage, clearElements } = useDocumentStore();
  const confirmClear = () => {
    if (window.confirm('Remove every component from the page? You can undo this with Ctrl+Z.')) clearElements();
  };
  const setBackground = useCallback((backgroundColor: string) => updatePage({ backgroundColor }), [updatePage]);

  return (
    <>
      <div className="border-b border-zinc-200 p-3">
        <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">Page settings</h2>
      </div>
      <div className="scroll-thin flex-1 overflow-y-auto">
        <PanelSection title="Size">
          <div className="space-y-2">
            <NumberField label="Desktop width" value={page.width} {...PAGE_LIMITS.width} onCommit={(width) => updatePage({ width })} />
            <NumberField label="Height" value={page.minHeight} {...PAGE_LIMITS.minHeight} onCommit={(minHeight) => updatePage({ minHeight })} />
          </div>
        </PanelSection>
        <PanelSection title="Appearance">
          <ColorField label="Background" value={page.backgroundColor} onCommit={setBackground} />
        </PanelSection>
        <PanelSection title="Grid">
          <NumberField label="Cell size" value={page.gridSize} {...PAGE_LIMITS.gridSize} onCommit={(gridSize) => updatePage({ gridSize })} />
        </PanelSection>
        <div className="space-y-2 p-3">
          <button
            type="button"
            onClick={resetPage}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
          >
            <RotateCcw size={13} /> Reset page settings
          </button>
          <button
            type="button"
            onClick={confirmClear}
            disabled={!elements.length}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-200 py-1.5 text-xs text-red-600 enabled:hover:bg-red-50 disabled:opacity-40"
          >
            <Trash2 size={13} /> Clear canvas
          </button>
        </div>
      </div>
    </>
  );
};