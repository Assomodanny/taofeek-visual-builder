import { create } from 'zustand';
import type { ProjectDocument } from '../types/page';
import { emptyHistory, record, stepBack, stepForward, type History } from '../utils/history';
import { useDocumentStore } from './documentStore';

interface HistoryState extends History<ProjectDocument> {
  undo: () => void;
  redo: () => void;
}

const snapshot = ({ name, page, elements }: ProjectDocument): ProjectDocument => ({ name, page, elements });

/** True while undo or redo is writing, so that write is not recorded again. */
let applying = false;

export const useHistoryStore = create<HistoryState>()((set, get) => {
  const travel = (step: typeof stepBack<ProjectDocument>) => {
    const result = step(get(), snapshot(useDocumentStore.getState()));
    if (!result) return;
    applying = true;
    useDocumentStore.setState(result.present);
    applying = false;
    set(result.history);
  };

  return {
    ...emptyHistory<ProjectDocument>(),
    undo: () => travel(stepBack),
    redo: () => travel(stepForward),
  };
});

// Every real change to the document is recorded here. Document actions return the
// same objects when nothing changes, so comparing references avoids duplicates.
useDocumentStore.subscribe((state, previous) => {
  if (applying) return;
  if (state.name === previous.name && state.page === previous.page && state.elements === previous.elements) return;
  useHistoryStore.setState((history) => record(history, snapshot(previous)));
});