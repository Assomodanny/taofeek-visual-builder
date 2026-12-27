import { Copy, Trash2 } from 'lucide-react';
import { IconButton } from '../components/ui/IconButton';
import { useEditorStore } from '../store/editorStore';
import { deleteSelection, duplicateSelection } from '../store/selectionActions';

export const SelectionActions = () => {
  const empty = useEditorStore((s) => !s.selectedIds.length);
  return (
    <>
      <IconButton icon={Copy} label="Duplicate (Ctrl D)" disabled={empty} onClick={duplicateSelection} />
      <IconButton icon={Trash2} label="Delete (Del)" disabled={empty} onClick={deleteSelection} />
    </>
  );
};