import { useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { CartLineRow } from '@/components/cart/CartLineRow';
import { RemarkBox } from '@/components/cart/RemarkBox';
import { BeverageSuggestion } from '@/components/cart/BeverageSuggestion';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/format';
import { ROUTES } from '@/constants';

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { lines, subtotal } = useCart();

  const footer =
    lines.length > 0 ? (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Subtotal</span>
          <span className="text-lg font-bold text-ink">{formatCurrency(subtotal)}</span>
        </div>
        <Button
          fullWidth
          size="lg"
          onClick={() => {
            onClose();
            navigate(ROUTES.checkout);
          }}
        >
          Proceed to checkout
        </Button>
      </div>
    ) : undefined;

  return (
    <Sheet open={open} onClose={onClose} title="Your order" footer={footer}>
      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <ShoppingBag className="h-8 w-8 text-line" aria-hidden />
          <p className="text-sm text-muted">Your cart is empty.</p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {lines.map((line) => (
              <CartLineRow key={`${line.itemId}:${line.variantId}`} line={line} />
            ))}
          </ul>
          <div className="space-y-4 pt-4">
            <BeverageSuggestion />
            <RemarkBox />
          </div>
        </>
      )}
    </Sheet>
  );
}
