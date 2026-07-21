import type { OrderStatus } from '@/types/database';
import type { ButtonVariant } from '@/components/ui/Button';

export const ROUTES = {
  tableEntry: '/t/:token',
  menu: '/menu',
  checkout: '/checkout',
  orderStatus: '/order/:orderId',
  adminLogin: '/admin/login',
  admin: '/admin',
  adminQr: '/admin/qr',
} as const;

export const QUERY_KEYS = {
  menu: ['menu'] as const,
  settings: ['settings'] as const,
  orderStatus: (orderId: string) => ['order-status', orderId] as const,
  adminOrders: ['admin', 'orders'] as const,
  tableQrCodes: ['admin', 'qr-codes'] as const,
};

/**
 * Category names treated as beverages. The schema has no drink flag, so the
 * customer menu is matched on category name (case-insensitive, substring).
 */
export const BEVERAGE_CATEGORY_KEYWORDS = [
  'beverage',
  'drink',
  'juice',
  'shake',
  'mocktail',
  'cocktail',
  'coffee',
  'tea',
  'smoothie',
  'soda',
  'refresh',
] as const;

/** How many drinks to surface in the cart suggestion strip. */
export const BEVERAGE_SUGGESTION_LIMIT = 6;

export const STORAGE_KEYS = {
  table: 'cs.table',
  cart: 'cs.cart',
  cartRemark: 'cs.cart.remark',
  lastOrder: 'cs.lastOrder',
  addOn: 'cs.addOn',
} as const;

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
  pending: { label: 'Pending', tone: 'text-egg' },
  accepted: { label: 'Accepted', tone: 'text-ink' },
  preparing: { label: 'Preparing', tone: 'text-brick' },
  ready: { label: 'Ready', tone: 'text-veg' },
  completed: { label: 'Completed', tone: 'text-veg' },
  rejected: { label: 'Rejected', tone: 'text-nonveg' },
  cancelled: { label: 'Cancelled', tone: 'text-muted' },
};

/** Maps server-raised place_order exceptions to user-facing copy. */
export const ORDER_ERROR_MESSAGES: Record<string, string> = {
  INVALID_TABLE: 'This table code is not valid. Please ask our staff for help.',
  NAME_REQUIRED: 'Please enter your name.',
  INVALID_MOBILE: 'Please enter a valid 10-digit mobile number.',
  EMPTY_CART: 'Your cart is empty.',
  INVALID_QUANTITY: 'One of the items has an invalid quantity.',
  ITEM_UNAVAILABLE: 'An item in your cart just went out of stock. Please review your cart.',
  VARIANT_UNAVAILABLE: 'An option you selected is no longer available. Please review your cart.',
  INVALID_PARENT_ORDER: 'We could not find your earlier order. Please place this as a new order.',
  ORDER_CLOSED: 'Your earlier order has already been billed. Please place this as a new order.',
  TABLE_MISMATCH: 'Your earlier order was placed at a different table.',
};

export const ADMIN_ERROR_MESSAGES: Record<string, string> = {
  NOT_AUTHORIZED: 'You are not authorised to do that.',
  ORDER_NOT_FOUND: 'That order no longer exists.',
  INVALID_TRANSITION: 'That status change is not allowed from the current state.',
  NOT_READY: 'Only a ready order can be completed.',
};

export interface StatusAction {
  to: OrderStatus;
  label: string;
  variant: ButtonVariant;
}

/** Legal next actions per status, mirroring the DB state machine. */
export const STATUS_ACTIONS: Record<OrderStatus, StatusAction[]> = {
  pending: [
    { to: 'accepted', label: 'Accept', variant: 'primary' },
    { to: 'rejected', label: 'Reject', variant: 'secondary' },
  ],
  accepted: [
    { to: 'preparing', label: 'Start preparing', variant: 'primary' },
    { to: 'cancelled', label: 'Cancel', variant: 'ghost' },
  ],
  preparing: [
    { to: 'ready', label: 'Mark ready', variant: 'primary' },
    { to: 'cancelled', label: 'Cancel', variant: 'ghost' },
  ],
  ready: [
    { to: 'completed', label: 'Complete', variant: 'dark' },
    { to: 'cancelled', label: 'Cancel', variant: 'ghost' },
  ],
  completed: [],
  rejected: [],
  cancelled: [],
};

export interface StatusTab {
  key: string;
  label: string;
  statuses: OrderStatus[];
}

export const STATUS_TABS: StatusTab[] = [
  { key: 'new', label: 'New', statuses: ['pending'] },
  { key: 'active', label: 'In kitchen', statuses: ['accepted', 'preparing'] },
  { key: 'ready', label: 'Ready', statuses: ['ready'] },
  { key: 'done', label: 'Done', statuses: ['completed', 'rejected', 'cancelled'] },
];
