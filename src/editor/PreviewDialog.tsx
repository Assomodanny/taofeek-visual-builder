import { useMemo, useState } from 'react';
import { Modal } from '../components/ui/Modal';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import type { Device } from '../types/editor';
import { DEVICE_WIDTHS } from '../utils/constants';
import { exportProject } from '../utils/exportHtml';

const DEVICES: { id: Device; label: string }[] = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'tablet', label: 'Tablet' },
  { id: 'mobile', label: 'Mobile' },
];

/** Shows the exported page itself, without any editor outlines. */
export const PreviewDialog = ({ onClose }: { onClose: () => void }) => {
  const [device, setDevice] = useState<Device>(useEditorStore.getState().device);
  const [project] = useState(useDocumentStore.getState);
  const html = useMemo(() => exportProject(project).single, [project]);

  return (
    <Modal
      title="Preview"
      onClose={onClose}
      className="h-[94vh] max-h-none w-[96vw] max-w-none"
      actions={
        <div className="flex gap-0.5 rounded-lg border border-zinc-200 p-0.5">
          {DEVICES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
              className={`rounded-md px-2 py-1 text-xs ${device === id ? 'bg-accent-soft text-accent' : 'text-zinc-600'}`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="min-h-0 flex-1 overflow-auto bg-zinc-200">
        {/* An empty sandbox: the page is displayed but can run no scripts. */}
        <iframe
          title="Page preview"
          sandbox=""
          srcDoc={html}
          className="mx-auto block h-full max-w-full border-0 bg-white"
          style={{ width: device === 'desktop' ? '100%' : DEVICE_WIDTHS[device] }}
        />
      </div>
    </Modal>
  );
};