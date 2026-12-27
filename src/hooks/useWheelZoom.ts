import { useEffect, type RefObject } from 'react';
import { useEditorStore } from '../store/editorStore';

/** Ctrl/Cmd + wheel (and trackpad pinch) zooms the canvas, not the browser. */
export const useWheelZoom = (ref: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const { zoom, setZoom } = useEditorStore.getState();
      setZoom(zoom * Math.exp(-event.deltaY * 0.002));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [ref]);
};