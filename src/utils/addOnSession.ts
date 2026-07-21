import { STORAGE_KEYS } from '@/constants';

/**
 * The order a customer is currently adding items to. Set when they tap
 * "Add more items" on the order status screen, cleared once the add-on is
 * placed or abandoned. Session-scoped, like the cart.
 */
export interface AddOnSession {
  orderId: string;
  token: string;
  orderNumber: number;
}

export function readAddOnSession(): AddOnSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.addOn);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AddOnSession;
    return parsed.orderId && parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

export function startAddOnSession(session: AddOnSession): void {
  sessionStorage.setItem(STORAGE_KEYS.addOn, JSON.stringify(session));
}

export function clearAddOnSession(): void {
  sessionStorage.removeItem(STORAGE_KEYS.addOn);
}
