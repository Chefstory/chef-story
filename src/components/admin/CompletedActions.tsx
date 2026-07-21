import { useState } from 'react';
import { MessageCircle, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BillModal } from '@/components/admin/BillModal';
import { useSettings } from '@/hooks/useSettings';
import { buildWhatsAppThankYouUrl } from '@/utils/whatsapp';
import type { AdminOrder } from '@/types/domain';

export function CompletedActions({ order }: { order: AdminOrder }) {
  const { data: settings } = useSettings();
  const [billOpen, setBillOpen] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="primary"
        disabled={!settings}
        onClick={() => settings && window.open(buildWhatsAppThankYouUrl(order, settings), '_blank')}
      >
        <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp thank-you
      </Button>
      <Button size="sm" variant="secondary" disabled={!settings} onClick={() => setBillOpen(true)}>
        <Receipt className="h-4 w-4" aria-hidden /> View bill
      </Button>
      {settings && (
        <BillModal order={order} settings={settings} open={billOpen} onClose={() => setBillOpen(false)} />
      )}
    </div>
  );
}
