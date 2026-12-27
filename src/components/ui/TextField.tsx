import { useDraft } from './useDraft';

interface TextFieldProps {
  label: string;
  value: string;
  multiline?: boolean;
  placeholder?: string;
  onCommit: (value: string) => void;
}

/** Saves on blur (or Enter for single lines), so one edit is one change. */
export const TextField = ({ label, value, multiline, placeholder, onCommit }: TextFieldProps) => {
  const [draft, setDraft] = useDraft(value);
  const shared = {
    value: draft,
    placeholder,
    onBlur: () => draft !== value && onCommit(draft),
    className:
      'mt-1 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs text-zinc-900 outline-none focus:border-accent focus:bg-white',
  };

  return (
    <label className="block text-xs text-zinc-600">
      {label}
      {multiline ? (
        <textarea {...shared} rows={4} onChange={(e) => setDraft(e.target.value)} />
      ) : (
        <input
          {...shared}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      )}
    </label>
  );
};