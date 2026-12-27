import { clamp } from '../../utils/number';
import type { Sides } from '../../utils/style';
import { useDraft } from './useDraft';

const NAMES = ['Top', 'Right', 'Bottom', 'Left'];

const SideInput = ({ label, value, min, onCommit }: { label: string; value: number; min: number; onCommit: (v: number) => void }) => {
  const [draft, setDraft] = useDraft(String(value));

  const commit = () => {
    const parsed = Number(draft);
    if (draft.trim() === '' || !Number.isFinite(parsed)) return setDraft(String(value));
    const next = Math.round(clamp(parsed, min, 200));
    setDraft(String(next));
    if (next !== value) onCommit(next);
  };

  return (
    <label className="flex flex-col items-center gap-0.5 text-[10px] text-zinc-400">
      <input
        type="number"
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="h-7 w-full min-w-0 rounded-md border border-zinc-200 bg-zinc-50 text-center text-xs text-zinc-900 outline-none [appearance:textfield] focus:border-accent [&::-webkit-inner-spin-button]:appearance-none"
      />
      {label.split(' ').pop()}
    </label>
  );
};

/** Four inputs for padding or margin. */
export const SideFields = ({ label, value, min = 0, onCommit }: { label: string; value: Sides; min?: number; onCommit: (v: Sides) => void }) => (
  <div>
    <p className="mb-1 text-xs text-zinc-600">{label}</p>
    <div className="grid grid-cols-4 gap-1">
      {NAMES.map((name, index) => (
        <SideInput
          key={name}
          label={`${label} ${name}`}
          value={value[index]}
          min={min}
          onCommit={(side) => onCommit(value.map((v, i) => (i === index ? side : v)) as Sides)}
        />
      ))}
    </div>
  </div>
);