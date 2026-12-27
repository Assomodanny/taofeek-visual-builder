import { RotateCcw } from 'lucide-react';
import { NumberField } from '../components/ui/NumberField';
import { PanelSection } from '../components/ui/PanelSection';
import { useElementBox } from '../hooks/useElementBox';
import { useDocumentStore } from '../store/documentStore';
import type { BuilderElement } from '../types/element';
import { getLimits, heightKey, type Dimension } from '../utils/resize';

export const ElementSize = ({ element }: { element: BuilderElement }) => {
  const resizeElement = useDocumentStore((s) => s.resizeElement);
  const box = useElementBox(element.id);
  if (!box) return null;

  const field = (dimension: Dimension, label: string) => {
    const limits = getLimits(element.type, dimension);
    if (!limits) return null;
    const current = Math.round(box[dimension]);
    return (
      <NumberField
        key={`${element.id}-${dimension}`}
        label={label}
        value={current}
        {...limits}
        // Leaving the field unchanged must not turn an automatic size into a fixed one.
        onCommit={(value) => value !== current && resizeElement(element.id, { [dimension]: value })}
      />
    );
  };

  const reset = (
    <button
      type="button"
      onClick={() => resizeElement(element.id, { width: null, height: null })}
      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
    >
      <RotateCcw size={13} /> Reset size
    </button>
  );

  const height = heightKey(element.type) === 'minHeight' ? 'Min height' : 'Height';

  return (
    <PanelSection title="Size">
      <div className="space-y-2">
        {field('width', 'Width')}
        {field('height', height)}
        <p className="text-[11px] text-zinc-400">
          Width is {element.style.width === undefined ? 'automatic' : 'fixed'}. It never exceeds the space available.
        </p>
        {reset}
      </div>
    </PanelSection>
  );
};