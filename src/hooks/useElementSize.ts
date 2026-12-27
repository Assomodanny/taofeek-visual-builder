import { useEffect, type RefObject } from 'react';
import type { Size } from '../types/editor';

export const useElementSize = (ref: RefObject<HTMLElement | null>, onResize: (size: Size) => void) => {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      onResize({ width: node.clientWidth || width, height: node.clientHeight || height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, onResize]);
};