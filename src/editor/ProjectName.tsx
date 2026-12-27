import { AlertCircle, Check } from 'lucide-react';
import { useDraft } from '../components/ui/useDraft';
import { useDocumentStore } from '../store/documentStore';
import { useSaveStatusStore } from '../store/saveStatusStore';

export const ProjectName = () => {
  const { name, setName } = useDocumentStore();
  const failed = useSaveStatusStore((s) => s.failed);
  const [draft, setDraft] = useDraft(name);

  const commit = () => {
    if (draft.trim()) setName(draft);
    else setDraft(name);
  };

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <input
        aria-label="Project name"
        value={draft}
        maxLength={60}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="w-28 min-w-0 truncate rounded-md border border-transparent px-2 py-1 text-sm text-zinc-700 hover:border-zinc-200 focus:border-accent focus:outline-none sm:w-40"
      />
      <span
        role="status"
        className={`hidden items-center gap-1 text-[11px] whitespace-nowrap lg:flex ${failed ? 'text-red-600' : 'text-zinc-400'}`}
      >
        {failed ? <AlertCircle size={12} /> : <Check size={12} />}
        {failed ? 'Not saved: storage unavailable' : 'Saved locally'}
      </span>
    </div>
  );
};