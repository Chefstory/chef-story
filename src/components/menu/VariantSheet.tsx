import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';
import type { MenuItem } from '@/types/domain';

interface VariantSheetProps {
  item: MenuItem | null;
  onClose: () => void;
}

/** Pick a size/option for items that have more than one variant. */
export function VariantSheet({ item, onClose }: VariantSheetProps) {
  const { lines, addItem, increment, decrement } = useCart();

  return (
    <Sheet open={item !== null} onClose={onClose} title={item?.name}>
      {item && (
        <ul className="space-y-2 py-1">
          {item.variants.map((variant) => {
            const line = lines.find((l) => l.itemId === item.id && l.variantId === variant.id);
            return (
              <li
                key={variant.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3 shadow-soft"
              >
                <div>
                  <p className="font-semibold text-ink">{variant.label}</p>
                  <p className="text-sm text-muted">{formatCurrency(variant.price)}</p>
                </div>
                {line ? (
                  <QtyStepper
                    quantity={line.quantity}
                    onIncrement={() => increment(item.id, variant.id)}
                    onDecrement={() => decrement(item.id, variant.id)}
                    size="sm"
                  />
                ) : (
                  <Button size="sm" onClick={() => addItem(item, variant)}>
                    Add
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
