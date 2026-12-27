import { useEffect } from 'react';
import { useDndStore } from '../store/dndStore';
import { useEditorStore } from '../store/editorStore';
import { useHistoryStore } from '../store/historyStore';
import { useResizeStore } from '../store/resizeStore';
import { deleteSelection, duplicateSelection } from '../store/selectionActions';
import { ZOOM } from '../utils/constants';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Text boxes keep the browser's own undo. Number fields and menus do not need it. */
const isWritingText = (target: EventTarget | null) =>
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLInputElement && (target.type === 'text' || target.type === 'search'));

/** Returns true if the key press was an undo or redo. */
const handleHistoryKey = (event: KeyboardEvent): boolean => {
  const key = event.key.toLowerCase();
  if (!(event.ctrlKey || event.metaKey) || event.altKey || (key !== 'z' && key !== 'y')) return false;
  if (isWritingText(event.target)) return true;
  event.preventDefault();
  // Changing history in the middle of a drag or resize would be confusing.
  if (useDndStore.getState().active || useResizeStore.getState().draft) return true;
  const { undo, redo } = useHistoryStore.getState();
  if (key === 'y' || event.shiftKey) redo();
  else undo();
  return true;
};

export const useEditorShortcuts = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (handleHistoryKey(event) || isTyping(event.target)) return;
      const editor = useEditorStore.getState();
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      const actions: Record<string, (() => void) | undefined> = mod
        ? {
            '=': () => editor.zoomBy(ZOOM.step),
            '+': () => editor.zoomBy(ZOOM.step),
            '-': () => editor.zoomBy(-ZOOM.step),
            '0': () => editor.setZoom(1),
            d: duplicateSelection,
          }
        : {
            delete: deleteSelection,
            backspace: deleteSelection,
            g: editor.toggleGrid,
            '[': () => editor.togglePanel('left'),
            ']': () => editor.togglePanel('right'),
            escape: () => {
              editor.select(null);
              if (editor.compact) editor.closePanels();
            },
          };

      const action = actions[key];
      // Not in the middle of a drag or resize.
      if (!action || event.altKey || useDndStore.getState().active || useResizeStore.getState().draft) return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};