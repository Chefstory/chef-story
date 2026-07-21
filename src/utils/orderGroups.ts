import type { AdminOrder } from '@/types/domain';

export interface OrderGroupInfo {
  /** Order number of the first ticket in the session. */
  rootOrderNumber: number;
  /** Tickets in the session, including this one. */
  ticketCount: number;
  /** Combined total the table owes across every ticket in the session. */
  groupTotal: number;
  /** True when this ticket was added after the first one. */
  isAddOn: boolean;
}

/**
 * Groups add-on tickets with the order they were added to, keyed by order id.
 * Only orders that are part of a multi-ticket session get an entry, so a plain
 * single order renders exactly as before.
 */
export function buildOrderGroups(orders: AdminOrder[]): Map<string, OrderGroupInfo> {
  const byRoot = new Map<string, AdminOrder[]>();
  for (const order of orders) {
    const rootId = order.parentOrderId ?? order.id;
    const group = byRoot.get(rootId);
    if (group) group.push(order);
    else byRoot.set(rootId, [order]);
  }

  const info = new Map<string, OrderGroupInfo>();
  for (const [rootId, group] of byRoot) {
    if (group.length < 2) continue;
    // The root may have scrolled out of the fetched window; the lowest order
    // number in the group is the same ticket in practice.
    const root = group.find((o) => o.id === rootId);
    const rootOrderNumber = root?.orderNumber ?? Math.min(...group.map((o) => o.orderNumber));
    const groupTotal = group.reduce((sum, o) => sum + o.total, 0);

    for (const order of group) {
      info.set(order.id, {
        rootOrderNumber,
        ticketCount: group.length,
        groupTotal,
        isAddOn: order.parentOrderId !== null,
      });
    }
  }

  return info;
}
