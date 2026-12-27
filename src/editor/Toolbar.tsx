import { Grid3x3, Layers, PanelLeft, PanelRight } from 'lucide-react';
import { IconButton } from '../components/ui/IconButton';
import { useEditorStore } from '../store/editorStore';
import { DeviceSwitcher } from './DeviceSwitcher';
import { HistoryControls } from './HistoryControls';
import { OutputControls } from './OutputControls';
import { ProjectName } from './ProjectName';
import { SelectionActions } from './SelectionActions';
import { ZoomControls } from './ZoomControls';

const Divider = () => <span className="mx-1 hidden h-5 w-px bg-zinc-200 sm:block" />;

export const Toolbar = () => {
  const { leftOpen, rightOpen, showGrid, togglePanel, toggleGrid } = useEditorStore();

  return (
    <header className="z-30 flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-zinc-200 bg-white px-2 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton icon={PanelLeft} label="Toggle components panel ( [ )" active={leftOpen} onClick={() => togglePanel('left')} />
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent text-white">
          <Layers size={15} />
        </span>
        <span className="hidden text-sm font-semibold whitespace-nowrap xl:block">Taofeek Visual Builder</span>
        <Divider />
        <ProjectName />
      </div>

      <div className="order-last flex w-full justify-center md:order-none md:w-auto">
        <DeviceSwitcher />
      </div>

      <div className="flex flex-wrap items-center gap-0.5">
        <HistoryControls />
        <Divider />
        <SelectionActions />
        <Divider />
        <ZoomControls />
        <Divider />
        <IconButton icon={Grid3x3} label="Toggle grid (G)" active={showGrid} onClick={toggleGrid} />
        <IconButton icon={PanelRight} label="Toggle properties panel ( ] )" active={rightOpen} onClick={() => togglePanel('right')} />
        <Divider />
        <OutputControls />
      </div>
    </header>
  );
};