import { useEffect, useRef } from 'react';
import { isHexColor } from '../../utils/number';
import { useDraft } from './useDraft';

interface ColorFieldProps {
  label: string;
  value: string;
  onCommit: (value: string) => void;
}

export const ColorField = ({ label, value, onCommit }: ColorFieldProps) => {
  const [draft, setDraft] = useDraft(value);
  const picker = useRef<HTMLInputElement>(null);

  // The native "change" event fires once when the picker closes; React's onChange
  // fires on every drag movement, which would flood the undo history.
  useEffect(() => {
    const node = picker.current;
    if (!node) return;
    const commit = () => onCommit(node.value);
    node.addEventListener('change', commit);
    return () => node.removeEventListener('change', commit);
  }, [onCommit]);

  const commitText = () => {
    const next = (draft.startsWith('#') ? draft : `#${draft}`).toLowerCase();
    if (isHexColor(next)) onCommit(next);
    else setDraft(value);
  };

  return (
    <div className="flex items-center justify-between gap-3 text-xs text-zinc-600">
      {label}
      <span className="flex w-28 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-1.5 focus-within:border-accent">
        <input
          ref={picker}
          type="color"
          aria-label={`${label} picker`}
          value={isHexColor(draft) ? draft : value}
          onChange={(e) => setDraft(e.target.value)}
          className="size-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <input
          aria-label={`${label} hex value`}
          value={draft}
          spellCheck={false}
          maxLength={7}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitText}
          onKeyDown={(e) => e.key === 'Enter' && commitText()}
          className="h-7 w-full min-w-0 bg-transparent font-mono text-[11px] text-zinc-900 uppercase outline-none"
        />
      </span>
    </div>
  );
};