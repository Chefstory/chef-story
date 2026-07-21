import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';

/** Sticky bottom bar that opens the cart. Hidden when the cart is empty. */
export function CartBar({ onOpen }: { onOpen: () => void }) {
  const { itemCount, subtotal } = useCart();
  if (itemCount === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md p-4">
      <button
        type="button"
        onClick={onOpen}
        className="pointer-events-auto flex w-full items-center justify-between rounded-2xl bg-ink px-4 py-3.5 text-paper shadow-card transition active:scale-[0.99]"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ShoppingBag className="h-4 w-4" aria-hidden />
          {itemCount} item{itemCount > 1 ? 's' : ''}
        </span>
        <span className="text-sm font-bold">{formatCurrency(subtotal)} · View cart</span>
      </button>
    </div>
  );
}
