import { Trash2 } from 'lucide-react';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { FoodTypeMark } from '@/components/ui/FoodTypeMark';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';
import type { CartLine } from '@/types/domain';

export function CartLineRow({ line }: { line: CartLine }) {
  const { increment, decrement, removeLine } = useCart();
  return (
    <li className="flex items-center gap-3 py-3">
      <FoodTypeMark type={line.foodType} className="mt-1 self-start" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{line.itemName}</p>
        {line.variantLabel !== 'Regular' && (
          <p className="text-xs text-muted">{line.variantLabel}</p>
        )}
        <p className="mt-0.5 text-sm font-semibold text-ink">
          {formatCurrency(line.unitPrice * line.quantity)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <QtyStepper
          quantity={line.quantity}
          onIncrement={() => increment(line.itemId, line.variantId)}
          onDecrement={() => decrement(line.itemId, line.variantId)}
          size="sm"
        />
        <button
          type="button"
          onClick={() => removeLine(line.itemId, line.variantId)}
          className="flex items-center gap-1 text-xs text-muted hover:text-nonveg"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
        </button>
      </div>
    </li>
  );
}
