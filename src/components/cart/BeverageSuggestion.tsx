import { useState } from 'react';
import { CupSoda, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { FoodTypeMark } from '@/components/ui/FoodTypeMark';
import { VariantSheet } from '@/components/menu/VariantSheet';
import { useBeverageSuggestion } from '@/hooks/useBeverageSuggestion';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';
import type { MenuItem } from '@/types/domain';

/**
 * Drinks strip inside the cart. Stays visible for the whole order so a table
 * can keep adding rounds; the heading softens once the first drink is in.
 */
export function BeverageSuggestion() {
  const { items, cartHasBeverage } = useBeverageSuggestion();
  const { lines, addItem, increment, decrement } = useCart();
  const [dismissed, setDismissed] = useState(false);
  const [variantItem, setVariantItem] = useState<MenuItem | null>(null);

  if (items.length === 0 || dismissed) return null;

  return (
    <section className="rounded-2xl bg-surface p-3.5 shadow-soft">
      <div className="flex items-start gap-2">
        <CupSoda className="mt-0.5 h-4 w-4 shrink-0 text-brick" aria-hidden />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-ink">
            {cartHasBeverage ? 'Add more drinks' : 'Something to drink?'}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {cartHasBeverage
              ? 'Tap to add another round for the table.'
              : 'Your order has no beverages yet.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide drink suggestions"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted hover:bg-line/50"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>

      <ul className="-mx-3.5 mt-3 flex gap-2.5 overflow-x-auto px-3.5 pb-1">
        {items.map((item) => {
          const hasVariants = item.variants.length > 1;
          const defaultVariant = item.variants.find((v) => v.isDefault) ?? item.variants[0];
          const itemLines = lines.filter((l) => l.itemId === item.id);
          const totalQty = itemLines.reduce((n, l) => n + l.quantity, 0);
          const singleLine = hasVariants ? undefined : itemLines[0];

          return (
            <li
              key={item.id}
              className="flex w-36 shrink-0 flex-col justify-between rounded-xl border border-line bg-paper p-2.5"
            >
              <div className="flex items-start gap-1.5">
                <FoodTypeMark type={item.foodType} />
                <p className="line-clamp-2 min-w-0 flex-1 text-xs font-semibold leading-snug text-ink">
                  {item.name}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-ink">
                  {formatCurrency(defaultVariant.price)}
                  {hasVariants && <span className="ml-0.5 font-medium text-muted">+</span>}
                </span>
                {singleLine ? (
                  <QtyStepper
                    quantity={singleLine.quantity}
                    onIncrement={() => increment(item.id, defaultVariant.id)}
                    onDecrement={() => decrement(item.id, defaultVariant.id)}
                    size="sm"
                  />
                ) : (
                  <Button
                    size="sm"
                    variant={totalQty > 0 ? 'dark' : 'secondary'}
                    className="h-7 px-2 text-xs"
                    onClick={() =>
                      hasVariants ? setVariantItem(item) : addItem(item, defaultVariant)
                    }
                    aria-label={`Add ${item.name}`}
                  >
                    {totalQty > 0 ? (
                      `${totalQty} added`
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                        Add
                      </>
                    )}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <VariantSheet item={variantItem} onClose={() => setVariantItem(null)} />
    </section>
  );
}
