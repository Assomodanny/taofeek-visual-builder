export const GridOverlay = ({ size }: { size: number }) => (
  <div
    data-testid="grid"
    aria-hidden
    className="pointer-events-none absolute inset-0"
    style={{
      backgroundImage:
        'linear-gradient(to right, rgb(99 102 241 / 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgb(99 102 241 / 0.12) 1px, transparent 1px)',
      backgroundSize: `${size}px ${size}px`,
    }}
  />
);