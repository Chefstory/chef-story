import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import type { MenuCategory } from '@/types/domain';

interface CategoryNavProps {
  categories: MenuCategory[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

/** Sticky horizontal category pills; keeps the active pill in view. */
export function CategoryNav({ categories, activeId, onSelect }: CategoryNavProps) {
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeId]);

  return (
    <nav className="sticky top-[57px] z-10 border-b border-line bg-paper/95 backdrop-blur">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2.5">
        {categories.map((c) => {
          const active = c.id === activeId;
          return (
            <button
              key={c.id}
              ref={active ? activeRef : null}
              onClick={() => onSelect(c.id)}
              className={cn(
                'whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition',
                active ? 'bg-ink text-paper' : 'bg-surface text-muted border border-line',
              )}
            >
              {c.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
