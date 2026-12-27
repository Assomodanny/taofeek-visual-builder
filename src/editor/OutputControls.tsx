import { Code2, Eye } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '../components/ui/IconButton';
import { ExportDialog } from './ExportDialog';
import { PreviewDialog } from './PreviewDialog';

export const OutputControls = () => {
  const [open, setOpen] = useState<'preview' | 'export' | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      <IconButton icon={Eye} label="Preview" onClick={() => setOpen('preview')} />
      <IconButton icon={Code2} label="Export HTML and CSS" onClick={() => setOpen('export')} />
      {open === 'preview' && <PreviewDialog onClose={close} />}
      {open === 'export' && <ExportDialog onClose={close} />}
    </>
  );
};