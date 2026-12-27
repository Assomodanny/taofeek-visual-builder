import { useState } from 'react';
import { PanelSection } from '../components/ui/PanelSection';
import { TextField } from '../components/ui/TextField';
import { useDocumentStore } from '../store/documentStore';
import type { BuilderElement } from '../types/element';
import { isImageUrl } from '../utils/style';

/** Edits what an element says or shows. */
export const ContentSection = ({ element }: { element: BuilderElement }) => {
  const updateProps = useDocumentStore((s) => s.updateProps);
  const [error, setError] = useState('');
  const set = (patch: Record<string, string | string[]>) => updateProps(element.id, patch);

  const fields = () => {
    switch (element.type) {
      case 'heading':
      case 'paragraph':
        return <TextField label="Text" multiline value={element.props.text} onCommit={(text) => set({ text })} />;
      case 'button':
        return <TextField label="Label" value={element.props.text} onCommit={(text) => set({ text })} />;
      case 'image':
        return (
          <>
            <TextField
              label="Image address (URL)"
              placeholder="https://…"
              value={element.props.src}
              onCommit={(value) => {
                const src = value.trim();
                const ok = !src || isImageUrl(src);
                setError(ok ? '' : 'Use an address that starts with https:// or http://');
                if (ok) set({ src });
              }}
            />
            {error && <p className="text-[11px] text-red-600">{error}</p>}
            <TextField label="Description (alt text)" value={element.props.alt} onCommit={(alt) => set({ alt })} />
          </>
        );
      case 'video':
        return <TextField label="Caption" value={element.props.caption} onCommit={(caption) => set({ caption })} />;
      case 'navbar':
        return (
          <>
            <TextField label="Brand name" value={element.props.brand} onCommit={(brand) => set({ brand })} />
            <TextField
              label="Links (one per line)"
              multiline
              value={element.props.links.join('\n')}
              onCommit={(value) => set({ links: value.split('\n').map((link) => link.trim()).filter(Boolean) })}
            />
          </>
        );
      default:
        return null;
    }
  };

  const content = fields();
  return content && (
    <PanelSection title="Content">
      <div className="space-y-2">{content}</div>
    </PanelSection>
  );
};