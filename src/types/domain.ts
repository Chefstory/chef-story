import type { FoodType, OrderStatus } from '@/types/database';

export type { FoodType, OrderStatus };

/** A single purchasable price for an item (Regular / Half / Full / Potato ...). */
export interface MenuVariant {
  id: string;
  label: string;
  price: number;
  isDefault: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  foodType: FoodType;
  variants: MenuVariant[];
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  items: MenuItem[];
}

/** The table identity resolved from a scanned QR token. */
export interface ResolvedTable {
  tableId: string;
  floor: number;
  tableNumber: number;
  label: string | null;
  token: string;
}

/** A table with its active QR token, used by the admin QR generator. */
export interface TableQrCode {
  tableId: string;
  floor: number;
  floorName: string | null;
  tableNumber: number;
  label: string | null;
  token: string | null;
  /** Absolute customer URL encoded in the QR, or null when the table has no active token. */
  url: string | null;
}

/** A line in the client-side cart. Prices here are display-only. */
export interface CartLine {
  itemId: string;
  itemName: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  foodType: FoodType;
  quantity: number;
}

/** Payload the server validates and re-prices in place_order(). */
export interface PlaceOrderItem {
  item_id: string;
  variant_id: string;
  quantity: number;
}

export interface PlaceOrderInput {
  token: string;
  customerName: string;
  customerMobile: string;
  remark: string | null;
  items: PlaceOrderItem[];
}

/** A follow-up order at the same table, linked to an order already placed. */
export interface PlaceAddOnOrderInput {
  token: string;
  parentOrderId: string;
  parentToken: string;
  remark: string | null;
  items: PlaceOrderItem[];
}

export interface PlaceOrderResult {
  orderId: string;
  orderNumber: number;
  orderToken: string;
  total: number;
  /** Order number of the session root — present only for add-on orders. */
  parentOrderNumber?: number;
}

export interface OrderStatusItem {
  name: string;
  variant: string | null;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusView {
  orderNumber: number;
  status: OrderStatus;
  total: number;
  placedAt: string;
  floor: number;
  table: number;
  items: OrderStatusItem[];
}

export interface AdminOrderItem {
  id: string;
  name: string;
  variant: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: number;
  /** Root order of the table session when this ticket is an add-on. */
  parentOrderId: string | null;
  floor: number;
  table: number;
  customerName: string;
  customerMobile: string;
  remark: string | null;
  status: OrderStatus;
  subtotal: number;
  taxAmount: number;
  total: number;
  placedAt: string;
  items: AdminOrderItem[];
  bill: OrderBill | null;
}

export interface AdminProfile {
  id: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
}

export interface RestaurantSettings {
  restaurantName: string;
  logoUrl: string | null;
  phone: string | null;
  address: string | null;
  googleReviewUrl: string | null;
  gstNumber: string | null;
  taxPercentage: number;
  currency: string;
  whatsappEnabled: boolean;
}

export interface OrderBill {
  billNumber: string;
  amount: number;
  taxAmount: number;
  method: string;
  paidAt: string | null;
}
