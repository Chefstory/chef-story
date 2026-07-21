import { useCart } from '@/contexts/CartContext';

const MAX = 300;

/** Single order-level note (e.g. "less spicy, no onion"). */
export function RemarkBox() {
  const { remark, setRemark } = useCart();
  return (
    <div>
      <label htmlFor="order-remark" className="mb-1 block text-sm font-semibold text-ink">
        Any note for the kitchen?
      </label>
      <textarea
        id="order-remark"
        value={remark}
        maxLength={MAX}
        onChange={(e) => setRemark(e.target.value)}
        placeholder="e.g. Less spicy, no onion, extra cheese"
        rows={2}
        className="w-full resize-none rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
      />
      <p className="mt-1 text-right text-xs text-muted">
        {remark.length}/{MAX}
      </p>
    </div>
  );
}
