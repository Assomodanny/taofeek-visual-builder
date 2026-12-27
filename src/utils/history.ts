/** Pure undo/redo logic. It knows nothing about React or the stores. */
export interface History<T> {
  past: T[];
  future: T[];
}

export const HISTORY_LIMIT = 100;

export const emptyHistory = <T>(): History<T> => ({ past: [], future: [] });

/** Call after a change, with the value as it was before. A new change drops the redo list. */
export const record = <T>({ past }: History<T>, previous: T): History<T> => ({
  past: [...past, previous].slice(-HISTORY_LIMIT),
  future: [],
});

export const stepBack = <T>({ past, future }: History<T>, present: T) =>
  past.length
    ? { present: past[past.length - 1], history: { past: past.slice(0, -1), future: [present, ...future] } }
    : null;

export const stepForward = <T>({ past, future }: History<T>, present: T) =>
  future.length ? { present: future[0], history: { past: [...past, present], future: future.slice(1) } } : null;