import { formatCurrency, formatDateTime } from '@/utils/format';
import type { AdminOrder, RestaurantSettings } from '@/types/domain';

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );
}

/** Self-contained HTML invoice for printing. */
export function buildBillHtml(order: AdminOrder, settings: RestaurantSettings): string {
  const billNumber = order.bill?.billNumber ?? '—';
  const rows = order.items
    .map((i) => {
      const name = i.variant && i.variant !== 'Regular' ? `${i.name} (${i.variant})` : i.name;
      return `<tr>
        <td>${esc(name)}</td>
        <td class="c">${i.quantity}</td>
        <td class="r">${formatCurrency(i.unitPrice, settings.currency)}</td>
        <td class="r">${formatCurrency(i.lineTotal, settings.currency)}</td>
      </tr>`;
    })
    .join('');

  const taxRow =
    order.taxAmount > 0
      ? `<tr><td colspan="3" class="r">Tax</td><td class="r">${formatCurrency(order.taxAmount, settings.currency)}</td></tr>`
      : '';

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(billNumber)}</title>
  <style>
    * { font-family: -apple-system, Segoe UI, Roboto, sans-serif; }
    body { max-width: 360px; margin: 0 auto; padding: 16px; color: #16233D; }
    h1 { font-size: 18px; margin: 0; text-align: center; }
    .muted { color: #5B6472; font-size: 12px; text-align: center; margin: 2px 0; }
    .meta { font-size: 12px; margin: 12px 0; display: flex; justify-content: space-between; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
    th, td { padding: 6px 0; border-bottom: 1px dashed #EAE3D5; text-align: left; }
    .c { text-align: center; } .r { text-align: right; }
    tfoot td { border: 0; font-weight: 700; }
    .total td { border-top: 2px solid #16233D; font-size: 15px; }
    .thanks { text-align: center; font-size: 12px; color: #5B6472; margin-top: 16px; }
  </style></head><body>
    <h1>${esc(settings.restaurantName)}</h1>
    ${settings.address ? `<p class="muted">${esc(settings.address)}</p>` : ''}
    ${settings.phone ? `<p class="muted">${esc(settings.phone)}</p>` : ''}
    ${settings.gstNumber ? `<p class="muted">GSTIN: ${esc(settings.gstNumber)}</p>` : ''}
    <div class="meta">
      <div>Bill: <b>${esc(billNumber)}</b><br/>${formatDateTime(order.bill?.paidAt ?? order.placedAt)}</div>
      <div class="r">Order #${order.orderNumber}<br/>Floor ${order.floor} · Table ${order.table}</div>
    </div>
    <div class="meta"><div>${esc(order.customerName)}</div><div>${esc(order.customerMobile)}</div></div>
    <table>
      <thead><tr><th>Item</th><th class="c">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="3" class="r">Subtotal</td><td class="r">${formatCurrency(order.subtotal, settings.currency)}</td></tr>
        ${taxRow}
        <tr class="total"><td colspan="3" class="r">Grand Total</td><td class="r">${formatCurrency(order.total, settings.currency)}</td></tr>
      </tfoot>
    </table>
    <p class="thanks">Thank you for dining with us!</p>
  </body></html>`;
}

/** Open the bill in a new window and trigger the print dialog. */
export function printBill(html: string): void {
  const win = window.open('', '_blank', 'width=400,height=640');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}
