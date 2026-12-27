import { Maximize, Minus, Plus } from 'lucide-react';
import { IconButton } from '../components/ui/IconButton';
import { useCanvasWidth } from '../hooks/useCanvasWidth';
import { useEditorStore } from '../store/editorStore';
import { ZOOM } from '../utils/constants';

export const ZoomControls = () => {
  const { zoom, autoFit, zoomBy, setZoom, zoomToFit } = useEditorStore();
  const width = useCanvasWidth();

  return (
    <>
      <IconButton icon={Minus} label="Zoom out (Ctrl -)" disabled={zoom <= ZOOM.min} onClick={() => zoomBy(-ZOOM.step)} />
      <button
        type="button"
        title="Reset to 100% (Ctrl 0)"
        onClick={() => setZoom(1)}
        className="h-8 w-12 rounded-md text-xs text-zinc-700 tabular-nums hover:bg-zinc-100"
      >
        {Math.round(zoom * 100)}%
      </button>
      <IconButton icon={Plus} label="Zoom in (Ctrl +)" disabled={zoom >= ZOOM.max} onClick={() => zoomBy(ZOOM.step)} />
      <IconButton icon={Maximize} label="Zoom to fit" active={autoFit} onClick={() => zoomToFit(width)} />
    </>
  );
};