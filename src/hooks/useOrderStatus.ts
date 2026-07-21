import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants';
import { getOrderStatus } from '@/services/order.service';
import type { OrderStatus } from '@/types/domain';

const TERMINAL: OrderStatus[] = ['completed', 'rejected', 'cancelled'];

/** Polls an order's status until it reaches a terminal state. */
export function useOrderStatus(orderId: string | undefined, token: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.orderStatus(orderId ?? 'none'),
    queryFn: () => getOrderStatus(orderId as string, token as string),
    enabled: Boolean(orderId && token),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && TERMINAL.includes(status) ? false : 5000;
    },
  });
}
