import { Outlet } from 'react-router-dom';
import { TableProvider } from '@/contexts/TableContext';
import { CartProvider } from '@/contexts/CartContext';

/** Wraps the customer-facing routes with table + cart context. */
export function CustomerLayout() {
  return (
    <TableProvider>
      <CartProvider>
        <div className="mx-auto min-h-dvh w-full max-w-md bg-paper">
          <Outlet />
        </div>
      </CartProvider>
    </TableProvider>
  );
}
