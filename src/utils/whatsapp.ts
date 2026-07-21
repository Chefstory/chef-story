import { formatCurrency } from '@/utils/format';
import type { AdminOrder, RestaurantSettings } from '@/types/domain';

/**
 * Build a wa.me click-to-chat URL with a pre-filled thank-you message.
 * Free, no API — staff taps Send. Swap for a Business-API call later if needed.
 */
export function buildWhatsAppThankYouUrl(order: AdminOrder, settings: RestaurantSettings): string {
  const amount = order.bill ? order.bill.amount : order.total;
  const lines = [
    `Hi ${order.customerName},`,
    '',
    `Thank you for visiting ${settings.restaurantName} ❤️`,
    `Your bill amount is ${formatCurrency(amount, settings.currency)}.`,
    'We hope you enjoyed your meal!',
  ];
  if (settings.googleReviewUrl) {
    lines.push('', 'Please leave us a review:', settings.googleReviewUrl);
  }
  const text = encodeURIComponent(lines.join('\n'));
  const phone = `91${order.customerMobile}`; // 10-digit Indian number → country code
  return `https://wa.me/${phone}?text=${text}`;
}
