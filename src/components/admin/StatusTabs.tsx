import { cn } from '@/lib/cn';
import { STATUS_TABS } from '@/constants';
import type { AdminOrder } from '@/types/domain';

interface StatusTabsProps {
  orders: AdminOrder[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function StatusTabs({ orders, activeKey, onChange }: StatusTabsProps) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {STATUS_TABS.map((tab) => {
        const count = orders.filter((o) => tab.statuses.includes(o.status)).length;
        const active = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={cn(
              'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition',
              active ? 'bg-ink text-paper' : 'bg-surface text-muted border border-line',
            )}
          >
            {tab.label}
            <span
              className={cn(
                'rounded-full px-1.5 text-xs',
                active ? 'bg-paper/20 text-paper' : 'bg-line/70 text-ink',
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
