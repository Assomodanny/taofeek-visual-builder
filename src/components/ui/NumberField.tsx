import { useDraft } from './useDraft';

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onCommit: (value: number) => void;
}

/** Commits on Enter or blur, so one edit is one change (and later one undo step). */
export const NumberField = ({ label, value, min, max, unit = 'px', onCommit }: NumberFieldProps) => {
  const [draft, setDraft] = useDraft(String(value));

  const commit = () => {
    const parsed = Number(draft);
    if (draft.trim() === '' || !Number.isFinite(parsed)) return setDraft(String(value));
    const next = Math.round(Math.min(max, Math.max(min, parsed)));
    setDraft(String(next));
    onCommit(next);
  };

  return (
    <label className="flex items-center justify-between gap-3 text-xs text-zinc-600">
      {label}
      <span className="flex w-28 items-center rounded-md border border-zinc-200 bg-zinc-50 px-2 focus-within:border-accent focus-within:bg-white">
        <input
          type="number"
          inputMode="numeric"
          value={draft}
          min={min}
          max={max}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') setDraft(String(value));
          }}
          className="h-7 w-full min-w-0 bg-transparent text-zinc-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="pl-1 text-[11px] text-zinc-400">{unit}</span>
      </span>
    </label>
  );
};