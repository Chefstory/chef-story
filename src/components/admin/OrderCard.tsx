import { Layers, Phone } from 'lucide-react';
import { StatusActions } from '@/components/admin/StatusActions';
import { CompletedActions } from '@/components/admin/CompletedActions';
import { ORDER_STATUS_META } from '@/constants';
import { formatCurrency, relativeTime } from '@/utils/format';
import type { OrderGroupInfo } from '@/utils/orderGroups';
import type { AdminOrder } from '@/types/domain';

export function OrderCard({ order, group }: { order: AdminOrder; group?: OrderGroupInfo }) {
  const meta = ORDER_STATUS_META[order.status];

  return (
    <article className="rounded-2xl bg-surface p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-base font-bold text-ink">Order #{order.orderNumber}</p>
            {group && (
              <span className="flex items-center gap-1 rounded-full bg-egg/20 px-2 py-0.5 text-[11px] font-bold text-ink">
                <Layers className="h-3 w-3" aria-hidden />
                {group.isAddOn
                  ? `Add-on to #${group.rootOrderNumber}`
                  : `${group.ticketCount} tickets`}
              </span>
            )}
          </div>
          <p className="text-xs text-muted">
            Floor {order.floor} · Table {order.table} · {relativeTime(order.placedAt)}
          </p>
        </div>
        <span className={`rounded-full bg-paper px-2.5 py-1 text-xs font-bold ${meta.tone}`}>
          {meta.label}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-3 text-sm">
        <span className="font-semibold text-ink">{order.customerName}</span>
        <a href={`tel:${order.customerMobile}`} className="flex items-center gap-1 text-muted hover:text-ink">
          <Phone className="h-3.5 w-3.5" aria-hidden />
          {order.customerMobile}
        </a>
      </div>

      <ul className="mt-3 space-y-1.5">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0 flex-1 truncate text-ink">
              <span className="font-semibold">{item.quantity}×</span> {item.name}
              {item.variant && item.variant !== 'Regular' && (
                <span className="text-muted"> · {item.variant}</span>
              )}
            </span>
            <span className="text-muted">{formatCurrency(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      {order.remark && (
        <p className="mt-3 rounded-lg bg-egg/10 px-3 py-2 text-sm text-ink">
          <span className="font-semibold">Note: </span>
          {order.remark}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-sm text-muted">{group ? 'This ticket' : 'Total'}</span>
        <span className="text-base font-bold text-ink">{formatCurrency(order.total)}</span>
      </div>

      {group && (
        <div className="mt-1 flex items-center justify-between text-sm">
          <span className="text-muted">
            Table total · {group.ticketCount} tickets
          </span>
          <span className="font-bold text-ink">{formatCurrency(group.groupTotal)}</span>
        </div>
      )}

      <div className="mt-3 space-y-2">
        <StatusActions order={order} />
        {order.status === 'completed' && <CompletedActions order={order} />}
      </div>
    </article>
  );
}
