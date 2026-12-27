import { useState } from 'react';

/** Local text while typing; follows the saved value whenever that changes. */
export const useDraft = (value: string) => {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setDraft(value);
  }
  return [draft, setDraft] as const;
};