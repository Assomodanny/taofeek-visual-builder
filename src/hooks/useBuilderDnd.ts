import { MouseSensor, TouchSensor, useSensor, useSensors, type DragStartEvent } from '@dnd-kit/core';
import { useCallback, useEffect, useRef } from 'react';
import { useDndStore } from '../store/dndStore';
import { useDocumentStore } from '../store/documentStore';
import { useEditorStore } from '../store/editorStore';
import type { DragData } from '../types/dnd';
import { getDropTarget, type Point } from '../utils/dropTarget';

const SCROLL_ZONE = 48;
const SCROLL_SPEED = 12;

const pointOf = (event: Event): Point | null => {
  if (event instanceof MouseEvent) return { x: event.clientX, y: event.clientY };
  if (typeof TouchEvent !== 'undefined' && event instanceof TouchEvent && event.touches[0]) {
    return { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }
  return null;
};

/** Connects dnd-kit to the document: tracks the pointer, finds the drop spot and applies it. */
export const useBuilderDnd = () => {
  const sensors = useSensors(
    // A small distance keeps ordinary clicks working.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short press lets touch users still scroll.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );
  const pointer = useRef<Point | null>(null);
  const cleanup = useRef<(() => void) | null>(null);

  const update = useCallback(() => {
    const { active, setTarget } = useDndStore.getState();
    const artboard = document.querySelector<HTMLElement>('[data-artboard]');
    const canvas = document.querySelector('main');
    if (!active || !artboard || !canvas || !pointer.current) return;

    const view = canvas.getBoundingClientRect();
    const { x, y } = pointer.current;
    // Ignore parts of the page that are scrolled out of sight.
    const visible = x >= view.left && x <= view.right && y >= view.top && y <= view.bottom;
    const { elements } = useDocumentStore.getState();
    const draggedId = active.source === 'canvas' ? active.id : null;
    setTarget(visible ? getDropTarget(pointer.current, artboard, elements, draggedId) : null);
  }, []);

  const stop = useCallback(() => {
    cleanup.current?.();
    cleanup.current = null;
    useDndStore.getState().reset();
  }, []);

  useEffect(() => stop, [stop]);

  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    useDndStore.getState().start(active.data.current as DragData);
    pointer.current = pointOf(activatorEvent);
    const editor = useEditorStore.getState();
    if (editor.compact) editor.closePanels();

    const onMove = (event: Event) => {
      pointer.current = pointOf(event) ?? pointer.current;
      update();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove);

    // Scroll the canvas when the pointer is near its top or bottom edge.
    let frame = 0;
    const autoScroll = () => {
      const canvas = document.querySelector('main');
      if (canvas && pointer.current) {
        const view = canvas.getBoundingClientRect();
        const { x, y } = pointer.current;
        if (x >= view.left && x <= view.right) {
          const step = y > view.bottom - SCROLL_ZONE ? SCROLL_SPEED : y < view.top + SCROLL_ZONE ? -SCROLL_SPEED : 0;
          const before = canvas.scrollTop;
          canvas.scrollTop += step;
          if (canvas.scrollTop !== before) update();
        }
      }
      frame = requestAnimationFrame(autoScroll);
    };
    frame = requestAnimationFrame(autoScroll);

    cleanup.current = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      cancelAnimationFrame(frame);
    };
  };

  const onDragEnd = () => {
    const { active, target } = useDndStore.getState();
    if (active && target) {
      const { addElement, moveElement } = useDocumentStore.getState();
      const at = { parentId: target.parentId, index: target.index };
      const { select } = useEditorStore.getState();
      if (active.source === 'library') select(addElement(active.type, at));
      else {
        moveElement(active.id, at);
        select(active.id);
      }
    }
    stop();
  };

  return { sensors, onDragStart, onDragEnd, onDragCancel: stop };
};