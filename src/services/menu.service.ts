import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import type { FoodType, MenuCategory } from '@/types/domain';

interface VariantQueryRow {
  id: string;
  label: string;
  price: number;
  is_default: boolean;
  is_available: boolean;
  display_order: number;
}

interface ItemQueryRow {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  food_type: FoodType;
  is_available: boolean;
  display_order: number;
  menu_item_variants: VariantQueryRow[];
}

interface CategoryQueryRow {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  display_order: number;
  menu_items: ItemQueryRow[];
}

const byOrder = <T extends { display_order: number }>(a: T, b: T) =>
  a.display_order - b.display_order;

/**
 * Load the full customer menu. Availability + ordering are applied here so the
 * query stays simple and fully typed. Empty categories/items are dropped.
 */
export async function getMenu(): Promise<MenuCategory[]> {
  const { data, error } = await supabase
    .from('categories')
    .select(
      `id, name, description, image_url, is_active, display_order,
       menu_items (
         id, name, description, image_url, food_type, is_available, display_order,
         menu_item_variants ( id, label, price, is_default, is_available, display_order )
       )`,
    )
    .returns<CategoryQueryRow[]>();

  if (error) throw new AppError('MENU_LOAD_FAILED', error.message);

  return (data ?? [])
    .filter((c) => c.is_active)
    .sort(byOrder)
    .map<MenuCategory>((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      imageUrl: c.image_url,
      items: (c.menu_items ?? [])
        .filter((i) => i.is_available)
        .sort(byOrder)
        .map((i) => ({
          id: i.id,
          name: i.name,
          description: i.description,
          imageUrl: i.image_url,
          foodType: i.food_type,
          variants: (i.menu_item_variants ?? [])
            .filter((v) => v.is_available)
            .sort(byOrder)
            .map((v) => ({
              id: v.id,
              label: v.label,
              price: Number(v.price),
              isDefault: v.is_default,
            })),
        }))
        .filter((i) => i.variants.length > 0),
    }))
    .filter((c) => c.items.length > 0);
}
