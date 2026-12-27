import { useDndStore } from '../store/dndStore';

/** Shows where the dragged component will land. Positioned in screen coordinates. */
export const DropIndicator = () => {
  const indicator = useDndStore((s) => s.target?.indicator);
  if (!indicator) return null;
  const { kind, ...rect } = indicator;

  return (
    <div
      data-testid="drop-indicator"
      className={`pointer-events-none fixed z-40 rounded-sm ${kind === 'line' ? 'bg-accent' : 'border-2 border-accent bg-accent/10'}`}
      style={rect}
    />
  );
};