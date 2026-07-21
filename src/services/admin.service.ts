import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import { ADMIN_ERROR_MESSAGES } from '@/constants';
import type { AdminOrder, OrderStatus } from '@/types/domain';

interface OrderItemQueryRow {
  id: string;
  item_name_snapshot: string;
  variant_label_snapshot: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface PaymentQueryRow {
  bill_number: string;
  amount: number;
  tax_amount: number;
  method: string;
  paid_at: string | null;
}

interface OrderQueryRow {
  id: string;
  order_number: number;
  parent_order_id: string | null;
  floor_snapshot: number;
  table_number_snapshot: number;
  customer_name: string;
  customer_mobile: string;
  remark: string | null;
  status: OrderStatus;
  subtotal: number;
  tax_amount: number;
  total: number;
  placed_at: string;
  order_items: OrderItemQueryRow[];
  payments: PaymentQueryRow[];
}

function mapError(message: string): AppError {
  const code = message.trim().split(/\s|:/)[0] ?? 'ACTION_FAILED';
  return new AppError(code, ADMIN_ERROR_MESSAGES[code] ?? 'Could not complete the action. Please try again.');
}

/** Recent orders with line items + any bill, newest first. */
export async function getOrders(limit = 100): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `id, order_number, parent_order_id, floor_snapshot, table_number_snapshot, customer_name,
       customer_mobile, remark, status, subtotal, tax_amount, total, placed_at,
       order_items ( id, item_name_snapshot, variant_label_snapshot, unit_price, quantity, line_total ),
       payments ( bill_number, amount, tax_amount, method, paid_at )`,
    )
    .order('placed_at', { ascending: false })
    .limit(limit)
    .returns<OrderQueryRow[]>();

  if (error) throw new AppError('ORDERS_LOAD_FAILED', error.message);

  return (data ?? []).map((o) => {
    const payment = (o.payments ?? [])[0];
    return {
      id: o.id,
      orderNumber: o.order_number,
      parentOrderId: o.parent_order_id,
      floor: o.floor_snapshot,
      table: o.table_number_snapshot,
      customerName: o.customer_name,
      customerMobile: o.customer_mobile,
      remark: o.remark,
      status: o.status,
      subtotal: Number(o.subtotal),
      taxAmount: Number(o.tax_amount),
      total: Number(o.total),
      placedAt: o.placed_at,
      items: (o.order_items ?? []).map((i) => ({
        id: i.id,
        name: i.item_name_snapshot,
        variant: i.variant_label_snapshot,
        quantity: i.quantity,
        unitPrice: Number(i.unit_price),
        lineTotal: Number(i.line_total),
      })),
      bill: payment
        ? {
            billNumber: payment.bill_number,
            amount: Number(payment.amount),
            taxAmount: Number(payment.tax_amount),
            method: payment.method,
            paidAt: payment.paid_at,
          }
        : null,
    };
  });
}

/** Move an order to a new status (server validates the transition). */
export async function updateOrderStatus(orderId: string, to: OrderStatus): Promise<void> {
  const { error } = await supabase.rpc('update_order_status', { p_order_id: orderId, p_to: to });
  if (error) throw mapError(error.message);
}

export interface CompleteOrderResult {
  billNumber: string;
  total: number;
}

/** Complete a ready order: generates the bill and marks it completed. */
export async function completeOrder(orderId: string): Promise<CompleteOrderResult> {
  const { data, error } = await supabase.rpc('complete_order', { p_order_id: orderId });
  if (error) throw mapError(error.message);
  const r = data as unknown as { bill_number: string; total: number };
  return { billNumber: r.bill_number, total: Number(r.total) };
}
