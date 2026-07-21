/**
 * Hand-written subset of the Supabase schema used by the customer app.
 * Replace/extend later with `supabase gen types typescript` output.
 */
export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type FoodType = 'veg' | 'non_veg' | 'egg';
export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'rejected'
  | 'cancelled';

interface CategoryRow {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

interface MenuItemRow {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  food_type: FoodType;
  is_available: boolean;
  display_order: number;
}

interface MenuItemVariantRow {
  id: string;
  item_id: string;
  label: string;
  price: number;
  is_default: boolean;
  is_available: boolean;
  display_order: number;
}

interface RestaurantSettingsRow {
  id: string;
  restaurant_name: string;
  logo_url: string | null;
  phone: string | null;
  address: string | null;
  google_review_url: string | null;
  gst_number: string | null;
  tax_percentage: number;
  currency: string;
  whatsapp_enabled: boolean;
}

interface ProfileRow {
  id: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
}

interface OrderRow {
  id: string;
  order_number: number;
  table_id: string | null;
  floor_snapshot: number;
  table_number_snapshot: number;
  customer_name: string;
  customer_mobile: string;
  remark: string | null;
  status: OrderStatus;
  parent_order_id: string | null;
  is_locked: boolean;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total: number;
  version: number;
  placed_at: string;
  accepted_at: string | null;
  ready_at: string | null;
  completed_at: string | null;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  variant_id: string | null;
  item_name_snapshot: string;
  variant_label_snapshot: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface FloorRow {
  id: string;
  floor_number: number;
  name: string | null;
}

interface RestaurantTableRow {
  id: string;
  floor_id: string;
  table_number: number;
  label: string | null;
  seats: number | null;
  is_active: boolean;
}

interface QrTokenRow {
  id: string;
  table_id: string;
  token: string;
  is_active: boolean;
  created_at: string;
}

interface PaymentRow {
  id: string;
  order_id: string;
  bill_number: string;
  amount: number;
  tax_amount: number;
  method: string;
  paid_at: string | null;
}

/**
 * Shape supabase-js expects per table.
 *
 * Two things here are load-bearing, and getting either wrong makes the schema
 * stop matching GenericSchema — at which point every query silently resolves
 * to `never` instead of failing loudly:
 *   - `Relationships` must be present.
 *   - Rows are re-mapped through `Columns` because `interface` types have no
 *     implicit index signature and so are not assignable to the
 *     `Record<string, unknown>` that GenericTable requires. The mapped type
 *     produces an equivalent anonymous object type that is.
 */
type Columns<Row> = { [K in keyof Row]: Row[K] };

type Table<Row> = {
  Row: Columns<Row>;
  Insert: Partial<Columns<Row>>;
  Update: Partial<Columns<Row>>;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      categories: Table<CategoryRow>;
      menu_items: Table<MenuItemRow>;
      menu_item_variants: Table<MenuItemVariantRow>;
      restaurant_settings: Table<RestaurantSettingsRow>;
      profiles: Table<ProfileRow>;
      orders: Table<OrderRow>;
      order_items: Table<OrderItemRow>;
      payments: Table<PaymentRow>;
      floors: Table<FloorRow>;
      restaurant_tables: Table<RestaurantTableRow>;
      qr_tokens: Table<QrTokenRow>;
    };
    Views: Record<string, never>;
    Functions: {
      resolve_table: {
        Args: { p_token: string };
        Returns: {
          table_id: string;
          floor_number: number;
          table_number: number;
          label: string | null;
        }[];
      };
      place_order: {
        Args: {
          p_token: string;
          p_customer_name: string;
          p_customer_mobile: string;
          p_remark: string | null;
          p_items: Json;
        };
        Returns: Json;
      };
      place_addon_order: {
        Args: {
          p_token: string;
          p_parent_order_id: string;
          p_parent_token: string;
          p_remark: string | null;
          p_items: Json;
        };
        Returns: Json;
      };
      get_order_status: {
        Args: { p_order_id: string; p_token: string };
        Returns: Json;
      };
      update_order_status: {
        Args: { p_order_id: string; p_to: OrderStatus };
        Returns: undefined;
      };
      complete_order: {
        Args: { p_order_id: string; p_method?: string };
        Returns: Json;
      };
    };
    Enums: {
      food_type: FoodType;
      order_status: OrderStatus;
    };
  };
}
