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

export interface Database {
  public: {
    Tables: {
      categories: { Row: CategoryRow; Insert: Partial<CategoryRow>; Update: Partial<CategoryRow> };
      menu_items: { Row: MenuItemRow; Insert: Partial<MenuItemRow>; Update: Partial<MenuItemRow> };
      menu_item_variants: {
        Row: MenuItemVariantRow;
        Insert: Partial<MenuItemVariantRow>;
        Update: Partial<MenuItemVariantRow>;
      };
      restaurant_settings: {
        Row: RestaurantSettingsRow;
        Insert: Partial<RestaurantSettingsRow>;
        Update: Partial<RestaurantSettingsRow>;
      };
      profiles: { Row: ProfileRow; Insert: Partial<ProfileRow>; Update: Partial<ProfileRow> };
      orders: { Row: OrderRow; Insert: Partial<OrderRow>; Update: Partial<OrderRow> };
      order_items: { Row: OrderItemRow; Insert: Partial<OrderItemRow>; Update: Partial<OrderItemRow> };
      floors: { Row: FloorRow; Insert: Partial<FloorRow>; Update: Partial<FloorRow> };
      restaurant_tables: {
        Row: RestaurantTableRow;
        Insert: Partial<RestaurantTableRow>;
        Update: Partial<RestaurantTableRow>;
      };
      qr_tokens: { Row: QrTokenRow; Insert: Partial<QrTokenRow>; Update: Partial<QrTokenRow> };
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
