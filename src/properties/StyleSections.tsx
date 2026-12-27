import { AlignCenter, AlignLeft, AlignRight, RotateCcw, StretchHorizontal, type LucideIcon } from 'lucide-react';
import { useCallback } from 'react';
import { ColorField } from '../components/ui/ColorField';
import { IconButton } from '../components/ui/IconButton';
import { NumberField } from '../components/ui/NumberField';
import { PanelSection } from '../components/ui/PanelSection';
import { SideFields } from '../components/ui/SideFields';
import { useDocumentStore } from '../store/documentStore';
import type { BuilderElement, ElementStyle, ElementType } from '../types/element';
import { isHexColor } from '../utils/number';
import { formatSides, parseSides } from '../utils/style';

const TEXT: ElementType[] = ['heading', 'paragraph', 'button', 'navbar'];
const BOXES: ElementType[] = ['container', 'card', 'columns'];
const NEEDS_WIDTH: ElementType[] = ['image', 'video', 'spacer', 'divider'];

const TEXT_ALIGN: { value: 'left' | 'center' | 'right'; label: string; icon: LucideIcon }[] = [
  { value: 'left', label: 'Align text left', icon: AlignLeft },
  { value: 'center', label: 'Align text centre', icon: AlignCenter },
  { value: 'right', label: 'Align text right', icon: AlignRight },
];

const BLOCK_ALIGN: { value: string; label: string; icon: LucideIcon }[] = [
  { value: 'flex-start', label: 'Place at start', icon: AlignLeft },
  { value: 'center', label: 'Place in centre', icon: AlignCenter },
  { value: 'flex-end', label: 'Place at end', icon: AlignRight },
  { value: 'stretch', label: 'Stretch', icon: StretchHorizontal },
];

const WEIGHTS = [
  [300, 'Light'],
  [400, 'Regular'],
  [500, 'Medium'],
  [600, 'Semibold'],
  [700, 'Bold'],
  [800, 'Extra bold'],
] as const;

export const StyleSections = ({ element }: { element: BuilderElement }) => {
  const updateStyle = useDocumentStore((s) => s.updateStyle);
  const resetStyle = useDocumentStore((s) => s.resetStyle);
  const { type, style, id } = element;
  const set = useCallback((patch: ElementStyle) => updateStyle(id, patch), [updateStyle, id]);

  const isDivider = type === 'divider';
  const isText = TEXT.includes(type);
  const isBox = BOXES.includes(type);
  const hasTextColor = isText || isBox;

  const color = (label: string, value: unknown, fallback: string, onPick: (hex: string | undefined) => void) => {
    const shown = typeof value === 'string' && isHexColor(value) ? value : fallback;
    return (
      <div>
        <ColorField label={label} value={shown} onCommit={(hex) => hex !== shown && onPick(hex)} />
        {value !== undefined && (
          <button type="button" onClick={() => onPick(undefined)} className="mt-0.5 block w-full text-right text-[10px] text-zinc-400 hover:text-accent">
            Remove {label.toLowerCase()}
          </button>
        )}
      </div>
    );
  };

  const number = (label: string, current: number, min: number, max: number, onChange: (v: number) => void) => (
    <NumberField label={label} value={current} min={min} max={max} onCommit={(v) => v !== current && onChange(v)} />
  );

  // The divider's line is one CSS value: "<thickness>px solid <colour>".
  const [thickness = '1px', , lineColor = '#d4d4d8'] = String(style.borderTop ?? '').split(' ').filter(Boolean);
  const setLine = (width: number, hex: string) => set({ borderTop: `${width}px solid ${hex}` });

  return (
    <>
      {isText && (
        <PanelSection title="Typography">
          <div className="space-y-2">
            {number('Font size', Number(style.fontSize ?? 16), 8, 120, (fontSize) => set({ fontSize }))}
            <label className="flex items-center justify-between gap-3 text-xs text-zinc-600">
              Font weight
              <select
                value={Number(style.fontWeight ?? 400)}
                onChange={(e) => set({ fontWeight: Number(e.target.value) })}
                className="h-7 w-28 rounded-md border border-zinc-200 bg-zinc-50 px-1 text-zinc-900"
              >
                {WEIGHTS.map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </PanelSection>
      )}

      <PanelSection title="Colours">
        <div className="space-y-2">
          {isDivider
            ? color('Line colour', lineColor, '#d4d4d8', (hex) => setLine(parseFloat(thickness), hex ?? '#d4d4d8'))
            : color('Background', style.backgroundColor, '#ffffff', (backgroundColor) => set({ backgroundColor }))}
          {hasTextColor && color('Text colour', style.color, '#18181b', (value) => set({ color: value }))}
          {isDivider && number('Thickness', parseFloat(thickness), 1, 20, (width) => setLine(width, lineColor))}
        </div>
      </PanelSection>

      <PanelSection title="Alignment">
        <div className="space-y-2">
          {(isText || isBox) && type !== 'navbar' && (
            <div className="flex items-center justify-between text-xs text-zinc-600">
              Text
              <div className="flex gap-0.5">
                {TEXT_ALIGN.map(({ value, label, icon }) => (
                  <IconButton key={value} icon={icon} label={label} active={style.textAlign === value} onClick={() => set({ textAlign: value })} />
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-zinc-600">
            Element
            <div className="flex gap-0.5">
              {BLOCK_ALIGN.map(({ value, label, icon }) => (
                <IconButton
                  key={value}
                  icon={icon}
                  label={label}
                  active={(style.alignSelf ?? 'stretch') === value}
                  disabled={NEEDS_WIDTH.includes(type) && style.width === undefined}
                  onClick={() => set({ alignSelf: value === 'stretch' ? undefined : value })}
                />
              ))}
            </div>
          </div>
          {NEEDS_WIDTH.includes(type) && style.width === undefined && (
            <p className="text-[11px] text-zinc-400">Set a width first to move this element left, centre or right.</p>
          )}
        </div>
      </PanelSection>

      <PanelSection title="Spacing">
        <div className="space-y-3">
          {!isDivider && <SideFields label="Padding" value={parseSides(style.padding)} onCommit={(v) => set({ padding: formatSides(v) })} />}
          <SideFields label="Margin" value={parseSides(style.margin)} min={-200} onCommit={(v) => set({ margin: formatSides(v) })} />
          {isBox && number('Gap', Number(style.gap ?? 0), 0, 100, (gap) => set({ gap }))}
          {!isDivider && number('Corner radius', Number(style.borderRadius ?? 0), 0, 200, (borderRadius) => set({ borderRadius }))}
        </div>
      </PanelSection>

      <PanelSection title="Position">
        <div className="space-y-2">
          {number('Offset X', Number(style.left ?? 0), -1000, 1000, (left) => set({ position: 'relative', left }))}
          {number('Offset Y', Number(style.top ?? 0), -1000, 1000, (top) => set({ position: 'relative', top }))}
          <p className="text-[11px] text-zinc-400">Nudges the element without moving its neighbours.</p>
        </div>
      </PanelSection>

      <div className="p-3">
        <button
          type="button"
          onClick={() => resetStyle(id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
        >
          <RotateCcw size={13} /> Reset all styles
        </button>
      </div>
    </>
  );
};