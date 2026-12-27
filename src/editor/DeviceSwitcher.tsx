import { Monitor, Smartphone, Tablet, type LucideIcon } from 'lucide-react';
import { IconButton } from '../components/ui/IconButton';
import { useEditorStore } from '../store/editorStore';
import type { Device } from '../types/editor';

const DEVICES: { id: Device; label: string; icon: LucideIcon }[] = [
  { id: 'desktop', label: 'Desktop view', icon: Monitor },
  { id: 'tablet', label: 'Tablet view', icon: Tablet },
  { id: 'mobile', label: 'Mobile view', icon: Smartphone },
];

export const DeviceSwitcher = () => {
  const { device, setDevice } = useEditorStore();
  return (
    <div role="group" aria-label="Device preview width" className="flex gap-0.5 rounded-lg border border-zinc-200 p-0.5">
      {DEVICES.map(({ id, label, icon }) => (
        <IconButton key={id} icon={icon} label={label} active={device === id} onClick={() => setDevice(id)} className="!size-7" />
      ))}
    </div>
  );
};