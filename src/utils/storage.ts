import type { StateStorage } from 'zustand/middleware';

/** localStorage that never throws (private mode, blocked storage, full quota). */
export const createSafeStorage = (onWrite?: (ok: boolean) => void): StateStorage => ({
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
      onWrite?.(true);
    } catch {
      onWrite?.(false);
    }
  },
  removeItem: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* nothing to remove */
    }
  },
});