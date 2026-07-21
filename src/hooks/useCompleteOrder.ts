import { useMutation, useQueryClient } from '@tanstack/react-query';
import { completeOrder } from '@/services/admin.service';
import { QUERY_KEYS } from '@/constants';

export function useCompleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => completeOrder(orderId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.adminOrders }),
  });
}
