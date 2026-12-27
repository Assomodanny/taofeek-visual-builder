import { Search } from 'lucide-react';
import { useState } from 'react';
import { PanelSection } from '../components/ui/PanelSection';
import { CATALOG, CATEGORIES } from './catalog';
import { ComponentTile } from './ComponentTile';

export const ComponentSidebar = () => {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = CATALOG.filter((item) => item.label.toLowerCase().includes(term));

  return (
    <>
      <div className="border-b border-zinc-200 p-3">
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">Components</h2>
        <label className="flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2 focus-within:border-accent">
          <Search size={14} className="text-zinc-400" />
          <input
            type="search"
            aria-label="Search components"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8 w-full bg-transparent text-xs outline-none"
          />
        </label>
      </div>
      <div className="scroll-thin flex-1 overflow-y-auto">
        {CATEGORIES.map((category) => {
          const items = matches.filter((item) => item.category === category);
          if (!items.length) return null;
          return (
            <PanelSection key={category} title={category}>
              <ul className="grid grid-cols-2 gap-2">
                {items.map((item) => (
                  <ComponentTile key={item.type} item={item} />
                ))}
              </ul>
            </PanelSection>
          );
        })}
        {!matches.length && <p className="p-4 text-center text-xs text-zinc-500">No components match “{query}”.</p>}
      </div>
    </>
  );
};