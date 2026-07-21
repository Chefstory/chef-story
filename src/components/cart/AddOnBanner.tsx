import { PlusCircle } from 'lucide-react';
import type { AddOnSession } from '@/utils/addOnSession';

/**
 * Shown while the customer is building a follow-up order, so it is never a
 * surprise which order the new items attach to.
 */
export function AddOnBanner({
  addOn,
  onCancel,
}: {
  addOn: AddOnSession;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-line bg-egg/10 px-4 py-2.5">
      <PlusCircle className="h-4 w-4 shrink-0 text-brick" aria-hidden />
      <p className="min-w-0 flex-1 text-xs text-ink">
        Adding to <span className="font-bold">order #{addOn.orderNumber}</span> · same table, new
        kitchen ticket
      </p>
      <button
        type="button"
        onClick={onCancel}
        className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-line/50 hover:text-ink"
      >
        Cancel
      </button>
    </div>
  );
}
