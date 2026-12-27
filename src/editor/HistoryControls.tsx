import { Redo2, Undo2 } from 'lucide-react';
import { IconButton } from '../components/ui/IconButton';
import { useHistoryStore } from '../store/historyStore';

export const HistoryControls = () => {
  const { past, future, undo, redo } = useHistoryStore();
  return (
    <>
      <IconButton icon={Undo2} label="Undo (Ctrl Z)" disabled={!past.length} onClick={undo} />
      <IconButton icon={Redo2} label="Redo (Ctrl Y)" disabled={!future.length} onClick={redo} />
    </>
  );
};