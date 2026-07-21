import { Printer } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { buildBillHtml, printBill } from '@/utils/bill';
import type { AdminOrder, RestaurantSettings } from '@/types/domain';

interface BillModalProps {
  order: AdminOrder;
  settings: RestaurantSettings;
  open: boolean;
  onClose: () => void;
}

export function BillModal({ order, settings, open, onClose }: BillModalProps) {
  const footer = (
    <Button fullWidth size="lg" onClick={() => printBill(buildBillHtml(order, settings))}>
      <Printer className="h-4 w-4" aria-hidden /> Print bill
    </Button>
  );

  return (
    <Sheet open={open} onClose={onClose} title={order.bill?.billNumber ?? 'Bill'} footer={footer}>
      <div className="space-y-3 text-sm">
        <div className="text-center">
          <p className="font-display text-base font-bold text-ink">{settings.restaurantName}</p>
          {settings.address && <p className="text-xs text-muted">{settings.address}</p>}
        </div>

        <div className="flex justify-between text-xs text-muted">
          <span>Order #{order.orderNumber} · Floor {order.floor} · Table {order.table}</span>
          <span>{formatDateTime(order.bill?.paidAt ?? order.placedAt)}</span>
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2 py-2">
              <span className="min-w-0 flex-1 truncate text-ink">
                {item.quantity}× {item.name}
                {item.variant && item.variant !== 'Regular' && (
                  <span className="text-muted"> · {item.variant}</span>
                )}
              </span>
              <span className="text-ink">{formatCurrency(item.lineTotal, settings.currency)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-1">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal, settings.currency)}</span>
          </div>
          {order.taxAmount > 0 && (
            <div className="flex justify-between text-muted">
              <span>Tax</span>
              <span>{formatCurrency(order.taxAmount, settings.currency)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-1 text-base font-bold text-ink">
            <span>Grand Total</span>
            <span>{formatCurrency(order.total, settings.currency)}</span>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
