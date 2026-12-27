import { Image, Play } from 'lucide-react';
import type { ElementStyle } from '../types/element';
import type { RootProps } from './ElementRenderer';

interface MediaPlaceholderProps {
  kind: 'image' | 'video';
  label: string;
  style: ElementStyle;
  rootProps?: RootProps;
}

export const MediaPlaceholder = ({ kind, label, style, rootProps }: MediaPlaceholderProps) => {
  const Icon = kind === 'image' ? Image : Play;
  const colors = kind === 'image' ? { backgroundColor: '#f4f4f5', color: '#a1a1aa' } : { backgroundColor: '#27272a', color: '#e4e4e7' };

  return (
    <div
      {...rootProps}
      role="img"
      aria-label={label}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, ...colors, ...style }}
    >
      <Icon size={32} strokeWidth={1.5} />
      <span style={{ fontSize: 12 }}>{label}</span>
    </div>
  );
};