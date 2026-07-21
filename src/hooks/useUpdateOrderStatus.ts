import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateOrderStatus } from '@/services/admin.service';
import { QUERY_KEYS } from '@/constants';
import type { OrderStatus } from '@/types/domain';

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, to }: { orderId: string; to: OrderStatus }) => updateOrderStatus(orderId, to),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.adminOrders }),
  });
}
