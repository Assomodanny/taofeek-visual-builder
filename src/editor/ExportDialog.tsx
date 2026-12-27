import { Check, Copy, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Modal } from '../components/ui/Modal';
import { useDocumentStore } from '../store/documentStore';
import { downloadFile, slugify } from '../utils/download';
import { exportProject } from '../utils/exportHtml';

const button = 'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs';

export const ExportDialog = ({ onClose }: { onClose: () => void }) => {
  const [project] = useState(useDocumentStore.getState);
  const files = useMemo(() => exportProject(project), [project]);
  const [tab, setTab] = useState<'html' | 'css'>('html');
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(files[tab]);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <Modal title="Export code" onClose={onClose} className="h-[80vh] w-[min(760px,94vw)]">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="flex gap-1">
          {(['html', 'css'] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => {
                setTab(id);
                setStatus('idle');
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium uppercase ${tab === id ? 'bg-accent-soft text-accent' : 'text-zinc-500'}`}
            >
              {id}
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} className={`${button} border-zinc-200 hover:bg-zinc-50`}>
          {status === 'copied' ? <Check size={13} /> : <Copy size={13} />}
          {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy blocked: select the text' : `Copy ${tab.toUpperCase()}`}
        </button>
      </div>
      <pre tabIndex={0} className="scroll-thin min-h-0 flex-1 overflow-auto bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-100">
        {files[tab]}
      </pre>
      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-zinc-200 p-3">
        <button type="button" onClick={() => downloadFile('index.html', files.html, 'text/html')} className={`${button} border-zinc-200 hover:bg-zinc-50`}>
          <Download size={13} /> index.html
        </button>
        <button type="button" onClick={() => downloadFile('styles.css', files.css, 'text/css')} className={`${button} border-zinc-200 hover:bg-zinc-50`}>
          <Download size={13} /> styles.css
        </button>
        <button
          type="button"
          onClick={() => downloadFile(`${slugify(project.name)}.html`, files.single, 'text/html')}
          className={`${button} border-accent bg-accent text-white hover:opacity-90`}
        >
          <Download size={13} /> Single file
        </button>
      </footer>
    </Modal>
  );
};