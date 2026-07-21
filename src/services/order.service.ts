import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import { ORDER_ERROR_MESSAGES } from '@/constants';
import type {
  PlaceAddOnOrderInput,
  PlaceOrderInput,
  PlaceOrderResult,
  OrderStatusView,
} from '@/types/domain';
import type { Json } from '@/types/database';

interface PlaceOrderResponse {
  order_id: string;
  order_number: number;
  order_token: string;
  total: number;
}

/** Translate a Postgres-raised code into user-facing copy. */
function toAppError(rawMessage: string): AppError {
  const code = rawMessage.trim().split(/\s|:/)[0] ?? 'ORDER_FAILED';
  const friendly =
    ORDER_ERROR_MESSAGES[code] ?? 'We could not place your order. Please try again.';
  return new AppError(code, friendly);
}

/**
 * Place an order. Only item/variant IDs and quantities are sent; the server
 * re-reads prices, checks availability, and computes the total.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { data, error } = await supabase.rpc('place_order', {
    p_token: input.token,
    p_customer_name: input.customerName,
    p_customer_mobile: input.customerMobile,
    p_remark: input.remark,
    p_items: input.items as unknown as Json,
  });

  if (error) throw toAppError(error.message);

  const r = data as unknown as PlaceOrderResponse;
  return {
    orderId: r.order_id,
    orderNumber: r.order_number,
    orderToken: r.order_token,
    total: Number(r.total),
  };
}

/**
 * Place a follow-up order at the same table. The server copies the contact
 * details from the parent order, so the customer never re-enters them.
 */
export async function placeAddOnOrder(input: PlaceAddOnOrderInput): Promise<PlaceOrderResult> {
  const { data, error } = await supabase.rpc('place_addon_order', {
    p_token: input.token,
    p_parent_order_id: input.parentOrderId,
    p_parent_token: input.parentToken,
    p_remark: input.remark,
    p_items: input.items as unknown as Json,
  });

  if (error) throw toAppError(error.message);

  const r = data as unknown as PlaceOrderResponse & { parent_order_number: number };
  return {
    orderId: r.order_id,
    orderNumber: r.order_number,
    orderToken: r.order_token,
    total: Number(r.total),
    parentOrderNumber: r.parent_order_number,
  };
}

interface OrderStatusResponse {
  order_number: number;
  status: OrderStatusView['status'];
  total: number;
  placed_at: string;
  floor: number;
  table: number;
  items: { name: string; variant: string | null; quantity: number; line_total: number }[];
}

/** Read a customer's own order using the token returned at placement. */
export async function getOrderStatus(
  orderId: string,
  token: string,
): Promise<OrderStatusView | null> {
  const { data, error } = await supabase.rpc('get_order_status', {
    p_order_id: orderId,
    p_token: token,
  });
  if (error) throw new AppError('ORDER_STATUS_FAILED', error.message);
  if (!data) return null;

  const r = data as unknown as OrderStatusResponse;
  return {
    orderNumber: r.order_number,
    status: r.status,
    total: Number(r.total),
    placedAt: r.placed_at,
    floor: r.floor,
    table: r.table,
    items: r.items.map((i) => ({
      name: i.name,
      variant: i.variant,
      quantity: i.quantity,
      lineTotal: Number(i.line_total),
    })),
  };
}
