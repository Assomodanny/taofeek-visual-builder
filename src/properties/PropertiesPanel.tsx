import { CATALOG } from '../sidebar/catalog';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import { findElement } from '../utils/tree';
import { ContentSection } from './ContentSection';
import { ElementSize } from './ElementSize';
import { MultiSelection } from './MultiSelection';
import { PageProperties } from './PageProperties';
import { StyleSections } from './StyleSections';

/** Shows the selected element's settings, or the page settings when nothing is selected. */
export const PropertiesPanel = () => {
  const selectedId = useEditorStore((s) => s.selectedId);
  const element = useDocumentStore((s) => (selectedId ? findElement(s.elements, selectedId) : undefined));
  const count = useEditorStore((s) => s.selectedIds.length);
  if (count > 1) return <MultiSelection count={count} />;
  if (!element) return <PageProperties />;

  return (
    <>
      <div className="border-b border-zinc-200 p-3">
        <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
          {CATALOG.find((item) => item.type === element.type)?.label}
        </h2>
        <p className="mt-1 text-[11px] text-zinc-400">Press Esc to return to page settings.</p>
      </div>
      {/* The key gives each element fresh inputs. */}
      <div key={element.id} className="scroll-thin flex-1 overflow-y-auto">
        <ContentSection element={element} />
        <ElementSize element={element} />
        <StyleSections element={element} />
      </div>
    </>
  );
};