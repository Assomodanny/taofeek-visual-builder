import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import { DEVICE_WIDTHS } from '../utils/constants';

export const useCanvasWidth = (): number => {
  const device = useEditorStore((s) => s.device);
  const pageWidth = useDocumentStore((s) => s.page.width);
  return device === 'desktop' ? pageWidth : DEVICE_WIDTHS[device];
};