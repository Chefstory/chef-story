import { useMemo } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Plus, TriangleAlert } from 'lucide-react';
import { useOrderStatus } from '@/hooks/useOrderStatus';
import { FullPageState } from '@/components/common/FullPageState';
import { Spinner } from '@/components/common/Spinner';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { startAddOnSession } from '@/utils/addOnSession';
import { ORDER_STATUS_META, ROUTES, STORAGE_KEYS } from '@/constants';
import type { OrderStatus as OrderStatusValue } from '@/types/domain';

/** Statuses past which the kitchen has settled the ticket — no add-ons. */
const CLOSED: OrderStatusValue[] = ['completed', 'rejected', 'cancelled'];

interface LastOrder {
  orderId: string;
  token: string;
}

function readToken(orderId: string, stateToken: unknown): string | undefined {
  if (typeof stateToken === 'string') return stateToken;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.lastOrder);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as LastOrder;
    return parsed.orderId === orderId ? parsed.token : undefined;
  } catch {
    return undefined;
  }
}

export function OrderStatus() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const token = useMemo(
    () => (orderId ? readToken(orderId, (location.state as { token?: string } | null)?.token) : undefined),
    [orderId, location.state],
  );

  const { data, isLoading, isError } = useOrderStatus(orderId, token);

  if (!token) {
    return (
      <FullPageState
        icon={ClipboardList}
        title="Order details unavailable"
        message="We couldn't find this order on this device."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="h-7 w-7 text-brick" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <FullPageState
        icon={TriangleAlert}
        title="Couldn't load your order"
        message="Please check your connection and try again."
      />
    );
  }

  const meta = ORDER_STATUS_META[data.status];

  return (
    <div className="min-h-dvh px-4 py-8">
      <div className="flex flex-col items-center text-center">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-veg/10">
          <CheckCircle2 className="h-8 w-8 text-veg" aria-hidden />
        </span>
        <h1 className="mt-3 font-display text-xl font-extrabold text-ink">Order placed!</h1>
        <p className="mt-1 text-sm text-muted">
          Order #{data.orderNumber} · Floor {data.floor} · Table {data.table}
        </p>
        <span className={`mt-3 rounded-full bg-surface px-3 py-1 text-sm font-bold shadow-soft ${meta.tone}`}>
          {meta.label}
        </span>
      </div>

      <section className="mt-6 rounded-2xl bg-surface p-4 shadow-soft">
        <ul className="divide-y divide-line">
          {data.items.map((item, idx) => (
            <li key={idx} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span className="min-w-0 flex-1 truncate text-ink">
                {item.name}
                {item.variant && item.variant !== 'Regular' && (
                  <span className="text-muted"> · {item.variant}</span>
                )}
                <span className="text-muted"> × {item.quantity}</span>
              </span>
              <span className="font-semibold text-ink">{formatCurrency(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="text-sm text-muted">Total</span>
          <span className="text-lg font-bold text-ink">{formatCurrency(data.total)}</span>
        </div>
      </section>

      <p className="mt-4 text-center text-xs text-muted">
        Placed {formatDateTime(data.placedAt)} · updates automatically
      </p>

      <div className="mt-8 space-y-2">
        {!CLOSED.includes(data.status) && (
          <Button
            fullWidth
            size="lg"
            onClick={() => {
              startAddOnSession({
                orderId: orderId as string,
                token: token as string,
                orderNumber: data.orderNumber,
              });
              navigate(ROUTES.menu);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add more items
          </Button>
        )}
        <Button variant="secondary" fullWidth onClick={() => navigate(ROUTES.menu)}>
          Back to menu
        </Button>
      </div>

      {!CLOSED.includes(data.status) && (
        <p className="mt-2 text-center text-xs text-muted">
          New items go to the kitchen as a separate ticket for this table.
        </p>
      )}
    </div>
  );
}
