import { useMemo, useState } from 'react';
import { Inbox, TriangleAlert } from 'lucide-react';
import { useAdminOrders } from '@/hooks/useAdminOrders';
import { StatusTabs } from '@/components/admin/StatusTabs';
import { OrderCard } from '@/components/admin/OrderCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { FullPageState } from '@/components/common/FullPageState';
import { buildOrderGroups } from '@/utils/orderGroups';
import { STATUS_TABS } from '@/constants';
import type { AdminOrder } from '@/types/domain';

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-surface px-3 py-2 text-center shadow-soft">
      <p className="text-lg font-extrabold text-ink tabular-nums">{value}</p>
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
    </div>
  );
}

export function OrdersBoard() {
  const { data: orders, isLoading, isError } = useAdminOrders();
  const [activeKey, setActiveKey] = useState('new');

  const all: AdminOrder[] = useMemo(() => orders ?? [], [orders]);

  const stats = useMemo(() => {
    const count = (s: AdminOrder['status']) => all.filter((o) => o.status === s).length;
    return {
      pending: count('pending'),
      preparing: count('accepted') + count('preparing'),
      ready: count('ready'),
      completed: count('completed'),
    };
  }, [all]);

  // Built from every fetched order, not just the visible tab, so an add-on
  // still shows its link when the two tickets sit in different tabs.
  const groups = useMemo(() => buildOrderGroups(all), [all]);

  const activeTab = STATUS_TABS.find((t) => t.key === activeKey) ?? STATUS_TABS[0];
  const visible = all.filter((o) => activeTab.statuses.includes(o.status));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <FullPageState
        icon={TriangleAlert}
        title="Couldn't load orders"
        message="Check your connection — the board will reconnect automatically."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        <StatChip label="New" value={stats.pending} />
        <StatChip label="In kitchen" value={stats.preparing} />
        <StatChip label="Ready" value={stats.ready} />
        <StatChip label="Done" value={stats.completed} />
      </div>

      <StatusTabs orders={all} activeKey={activeKey} onChange={setActiveKey} />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <Inbox className="h-8 w-8 text-line" aria-hidden />
          <p className="text-sm text-muted">No orders here right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((order) => (
            <OrderCard key={order.id} order={order} group={groups.get(order.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
