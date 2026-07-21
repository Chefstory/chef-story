import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { STATUS_ACTIONS } from '@/constants';
import { useUpdateOrderStatus } from '@/hooks/useUpdateOrderStatus';
import { useCompleteOrder } from '@/hooks/useCompleteOrder';
import { AppError } from '@/types/app-error';
import type { AdminOrder, OrderStatus } from '@/types/domain';

export function StatusActions({ order }: { order: AdminOrder }) {
  const statusMutation = useUpdateOrderStatus();
  const completeMutation = useCompleteOrder();
  const actions = STATUS_ACTIONS[order.status];
  if (actions.length === 0) return null;

  const busy = statusMutation.isPending || completeMutation.isPending;
  const onError = (e: unknown) =>
    toast.error(e instanceof AppError ? e.message : 'Update failed');

  const run = (to: OrderStatus) => {
    if (to === 'completed') {
      completeMutation.mutate(order.id, {
        onSuccess: (r) => toast.success(`Bill ${r.billNumber} generated`),
        onError,
      });
    } else {
      statusMutation.mutate({ orderId: order.id, to }, { onError });
    }
  };

  const isLoading = (to: OrderStatus) =>
    to === 'completed'
      ? completeMutation.isPending
      : statusMutation.isPending && statusMutation.variables?.to === to;

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action.to}
          size="sm"
          variant={action.variant}
          disabled={busy}
          loading={isLoading(action.to)}
          onClick={() => run(action.to)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
