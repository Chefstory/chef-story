import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTable } from '@/contexts/TableContext';
import { useCart } from '@/contexts/CartContext';
import { usePlaceAddOnOrder, usePlaceOrder } from '@/hooks/usePlaceOrder';
import { useAddOnSession } from '@/hooks/useAddOnSession';
import { AddOnBanner } from '@/components/cart/AddOnBanner';
import { clearAddOnSession } from '@/utils/addOnSession';
import { RemarkBox } from '@/components/cart/RemarkBox';
import { Button } from '@/components/ui/Button';
import { FoodTypeMark } from '@/components/ui/FoodTypeMark';
import { formatCurrency } from '@/utils/format';
import { checkoutSchema, type CheckoutFormValues } from '@/schemas/checkout.schema';
import { AppError } from '@/types/app-error';
import { ROUTES, STORAGE_KEYS } from '@/constants';
import type { PlaceOrderResult } from '@/types/domain';

/** Server codes that mean the parent order can no longer take add-ons. */
const UNLINKABLE = ['INVALID_PARENT_ORDER', 'ORDER_CLOSED', 'TABLE_MISMATCH'];

export function Checkout() {
  const navigate = useNavigate();
  const { table } = useTable();
  const { lines, subtotal, remark, toOrderItems, clear } = useCart();
  const placeOrder = usePlaceOrder();
  const placeAddOn = usePlaceAddOnOrder();
  const { addOn, cancel: cancelAddOn } = useAddOnSession();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
  });

  // Can't checkout without a table or with an empty cart.
  if (!table) return <Navigate to={ROUTES.menu} replace />;
  if (lines.length === 0) return <Navigate to={ROUTES.menu} replace />;

  const trimmedRemark = remark.trim() ? remark.trim() : null;

  const mutationOptions = {
    onSuccess: (result: PlaceOrderResult) => {
      sessionStorage.setItem(
        STORAGE_KEYS.lastOrder,
        JSON.stringify({ orderId: result.orderId, token: result.orderToken }),
      );
      clear();
      clearAddOnSession();
      navigate(`/order/${result.orderId}`, {
        replace: true,
        state: { token: result.orderToken },
      });
    },
    onError: (error: unknown) => {
      // The parent order was billed or is otherwise gone — fall back to a
      // normal order rather than leaving the customer stuck.
      if (error instanceof AppError && UNLINKABLE.includes(error.code)) cancelAddOn();
      toast.error(
        error instanceof AppError ? error.message : 'Could not place your order. Please try again.',
      );
    },
  };

  const onSubmit = (data: CheckoutFormValues) => {
    placeOrder.mutate(
      {
        token: table.token,
        customerName: data.customerName,
        customerMobile: data.customerMobile,
        remark: trimmedRemark,
        items: toOrderItems(),
      },
      mutationOptions,
    );
  };

  const onAddOnSubmit = () => {
    if (!addOn) return;
    placeAddOn.mutate(
      {
        token: table.token,
        parentOrderId: addOn.orderId,
        parentToken: addOn.token,
        remark: trimmedRemark,
        items: toOrderItems(),
      },
      mutationOptions,
    );
  };

  const isPending = placeOrder.isPending || placeAddOn.isPending;

  return (
    <div className="min-h-dvh pb-28">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper/95 px-2 py-3 backdrop-blur">
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-line/50"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <h1 className="font-display text-lg font-extrabold text-ink">
          {addOn ? 'Add to order' : 'Checkout'}
        </h1>
      </header>

      {addOn && <AddOnBanner addOn={addOn} onCancel={cancelAddOn} />}

      <main className="space-y-5 px-4 py-4">
        <section className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">Order summary</h2>
          <ul className="divide-y divide-line">
            {lines.map((line) => (
              <li key={`${line.itemId}:${line.variantId}`} className="flex items-center gap-2 py-2.5">
                <FoodTypeMark type={line.foodType} />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">
                  {line.itemName}
                  {line.variantLabel !== 'Regular' && (
                    <span className="text-muted"> · {line.variantLabel}</span>
                  )}
                  <span className="text-muted"> × {line.quantity}</span>
                </span>
                <span className="text-sm font-semibold text-ink">
                  {formatCurrency(line.unitPrice * line.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-sm text-muted">Subtotal</span>
            <span className="text-lg font-bold text-ink">{formatCurrency(subtotal)}</span>
          </div>
        </section>

        <RemarkBox />

        {addOn ? (
          <p className="rounded-2xl bg-surface px-4 py-3 text-sm text-muted shadow-soft">
            Your name and number carry over from order #{addOn.orderNumber}. These items go to the
            kitchen as a new ticket and are billed with the rest of your table.
          </p>
        ) : (
        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="customerName" className="mb-1 block text-sm font-semibold text-ink">
              Name
            </label>
            <input
              id="customerName"
              autoComplete="name"
              {...register('customerName')}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
              placeholder="Your name"
            />
            {errors.customerName && (
              <p className="mt-1 text-xs text-nonveg">{errors.customerName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="customerMobile" className="mb-1 block text-sm font-semibold text-ink">
              Mobile number
            </label>
            <input
              id="customerMobile"
              inputMode="numeric"
              autoComplete="tel"
              {...register('customerMobile')}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
              placeholder="10-digit mobile"
            />
            {errors.customerMobile && (
              <p className="mt-1 text-xs text-nonveg">{errors.customerMobile.message}</p>
            )}
          </div>
        </form>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-line bg-paper p-4">
        {addOn ? (
          <Button fullWidth size="lg" loading={isPending} onClick={onAddOnSubmit}>
            Add to order #{addOn.orderNumber} · {formatCurrency(subtotal)}
          </Button>
        ) : (
          <Button type="submit" form="checkout-form" fullWidth size="lg" loading={isPending}>
            Place order · {formatCurrency(subtotal)}
          </Button>
        )}
      </div>
    </div>
  );
}
