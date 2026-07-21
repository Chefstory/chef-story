import { useMemo } from 'react';
import { BEVERAGE_CATEGORY_KEYWORDS, BEVERAGE_SUGGESTION_LIMIT } from '@/constants';
import { useMenu } from '@/hooks/useMenu';
import { useCart } from '@/contexts/CartContext';
import type { MenuCategory, MenuItem } from '@/types/domain';

const isBeverageCategory = (category: MenuCategory) => {
  const name = category.name.toLowerCase();
  return BEVERAGE_CATEGORY_KEYWORDS.some((keyword) => name.includes(keyword));
};

interface BeverageSuggestion {
  items: MenuItem[];
  /** True once at least one drink is in the cart — the strip stays, the copy softens. */
  cartHasBeverage: boolean;
}

/**
 * Drinks offered alongside the cart. The list stays available for the whole
 * session so a table can keep adding rounds; only the framing changes once the
 * first drink is in.
 */
export function useBeverageSuggestion(): BeverageSuggestion {
  const { data: categories } = useMenu();
  const { lines } = useCart();

  return useMemo(() => {
    const beverages = (categories ?? []).filter(isBeverageCategory).flatMap((c) => c.items);
    const beverageIds = new Set(beverages.map((i) => i.id));

    return {
      items: beverages.slice(0, BEVERAGE_SUGGESTION_LIMIT),
      cartHasBeverage: lines.some((l) => beverageIds.has(l.itemId)),
    };
  }, [categories, lines]);
}
