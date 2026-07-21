import { useMutation } from '@tanstack/react-query';
import { placeAddOnOrder, placeOrder } from '@/services/order.service';

export function usePlaceOrder() {
  return useMutation({ mutationFn: placeOrder });
}

/** Places a follow-up order linked to one the customer already has open. */
export function usePlaceAddOnOrder() {
  return useMutation({ mutationFn: placeAddOnOrder });
}
