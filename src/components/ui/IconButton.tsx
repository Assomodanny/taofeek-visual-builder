import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  /** Set for toggle buttons; highlights when true. */
  active?: boolean;
}

export const IconButton = ({ icon: Icon, label, active, className = '', ...props }: IconButtonProps) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={active}
    title={label}
    className={`grid size-8 shrink-0 place-items-center rounded-md transition-colors disabled:opacity-35 ${
      active ? 'bg-accent-soft text-accent' : 'text-zinc-600 enabled:hover:bg-zinc-100 enabled:hover:text-zinc-900'
    } ${className}`}
    {...props}
  >
    <Icon size={16} strokeWidth={1.75} />
  </button>
); 