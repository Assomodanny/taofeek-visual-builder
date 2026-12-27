import { useLayoutEffect, useState } from 'react';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import { useResizeStore } from '../store/resizeStore';

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Width available inside the parent, the most this element can use. */
  maxWidth: number;
}

/** Measures an element in page pixels (unaffected by zoom). */
export const useElementBox = (id: string | null): Box | null => {
  const [box, setBox] = useState<Box | null>(null);
  const elements = useDocumentStore((s) => s.elements);
  const page = useDocumentStore((s) => s.page);
  const device = useEditorStore((s) => s.device);
  const draft = useResizeStore((s) => s.draft);

  useLayoutEffect(() => {
    const node = id ? document.querySelector<HTMLElement>(`[data-el-id="${id}"]`) : null;
    const artboard = document.querySelector<HTMLElement>('[data-artboard]');
    if (!node || !artboard?.offsetWidth || !node.parentElement) return setBox(null);

    const measure = () => {
      const page = artboard.getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      const scale = page.width / artboard.offsetWidth;
      const parent = node.parentElement!;
      const css = getComputedStyle(parent);
      setBox({
        left: (rect.left - page.left) / scale,
        top: (rect.top - page.top) / scale,
        width: rect.width / scale,
        height: rect.height / scale,
        maxWidth: parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(artboard);
    return () => observer.disconnect();
  }, [id, elements, page, device, draft]);

  return box;
};