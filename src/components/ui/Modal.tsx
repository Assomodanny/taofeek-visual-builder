import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './IconButton';

interface ModalProps {
  title: string;
  onClose: () => void;
  /** Extra controls in the header. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export const Modal = ({ title, onClose, actions, className = '', children }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Stop editor shortcuts (Delete, undo and so on) from acting behind the dialog.
    const block = (event: KeyboardEvent) => event.stopPropagation();
    window.addEventListener('keydown', block, true);
    return () => window.removeEventListener('keydown', block, true);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className={`m-auto flex-col overflow-hidden rounded-xl bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-zinc-900/50 open:flex ${className}`}
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <div className="flex items-center gap-2">
          {actions}
          <IconButton icon={X} label="Close (Esc)" onClick={onClose} />
        </div>
      </header>
      {children}
    </dialog>
  );
};