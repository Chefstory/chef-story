import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { FoodTypeMark } from '@/components/ui/FoodTypeMark';
import { VariantSheet } from '@/components/menu/VariantSheet';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';
import type { MenuItem } from '@/types/domain';

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { lines, addItem, increment, decrement } = useCart();
  const [variantOpen, setVariantOpen] = useState(false);

  const hasVariants = item.variants.length > 1;
  const defaultVariant = item.variants.find((v) => v.isDefault) ?? item.variants[0];

  const itemLines = lines.filter((l) => l.itemId === item.id);
  const totalQty = itemLines.reduce((n, l) => n + l.quantity, 0);
  const singleLine = !hasVariants ? itemLines[0] : undefined;

  return (
    <article className="flex items-start justify-between gap-3 rounded-2xl bg-surface p-3.5 shadow-soft">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <FoodTypeMark type={item.foodType} />
          <h3 className="truncate font-semibold text-ink">{item.name}</h3>
        </div>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{item.description}</p>
        )}
        <p className="mt-1.5 text-sm font-bold text-ink">
          {formatCurrency(defaultVariant.price)}
          {hasVariants && <span className="ml-1 text-xs font-medium text-muted">onwards</span>}
        </p>
      </div>

      <div className="shrink-0 pt-0.5">
        {hasVariants ? (
          <Button size="sm" variant={totalQty > 0 ? 'dark' : 'primary'} onClick={() => setVariantOpen(true)}>
            {totalQty > 0 ? `${totalQty} in cart` : 'Add'}
          </Button>
        ) : singleLine ? (
          <QtyStepper
            quantity={singleLine.quantity}
            onIncrement={() => increment(item.id, defaultVariant.id)}
            onDecrement={() => decrement(item.id, defaultVariant.id)}
            size="sm"
          />
        ) : (
          <Button size="sm" onClick={() => addItem(item, defaultVariant)}>
            Add
          </Button>
        )}
      </div>

      {hasVariants && <VariantSheet item={variantOpen ? item : null} onClose={() => setVariantOpen(false)} />}
    </article>
  );
}
