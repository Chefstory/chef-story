import { useEffect, useState } from 'react';
import { Copy, Check, Download, QrCode as QrCodeIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/Skeleton';
import { downloadDataUrl, renderQrPng } from '@/services/qr.service';
import type { TableQrCode } from '@/types/domain';

interface QrCardProps {
  table: TableQrCode;
  /** Restaurant name printed above the code. */
  caption?: string;
}

/** One printable table card: QR image, table identity, copy + download actions. */
export function QrCard({ table, caption }: QrCardProps) {
  const [png, setPng] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { url, floor, floorName, tableNumber, label } = table;

  useEffect(() => {
    if (!url) return;
    let alive = true;
    renderQrPng(url)
      .then((data) => {
        if (alive) setPng(data);
      })
      .catch(() => {
        if (alive) setPng(null);
      });
    return () => {
      alive = false;
    };
  }, [url]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const title = label ?? `Table ${tableNumber}`;
  const filename = `qr-floor${floor}-table${tableNumber}.png`;

  async function copyUrl() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      toast.error('Could not copy the link.');
    }
  }

  return (
    <div className="qr-card flex flex-col items-center gap-3 rounded-2xl bg-surface p-4 text-center shadow-soft">
      <div>
        {caption && <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{caption}</p>}
        <p className="font-display text-base font-extrabold text-ink">{title}</p>
        <p className="text-xs text-muted">
          {floorName ?? `Floor ${floor}`} · Table {tableNumber}
        </p>
      </div>

      {!url ? (
        <div className="flex h-44 w-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line text-muted">
          <QrCodeIcon className="h-6 w-6" aria-hidden />
          <p className="px-3 text-xs">No active token</p>
        </div>
      ) : png ? (
        <img src={png} alt={`QR code for ${title}`} className="h-44 w-44 rounded-xl" />
      ) : (
        <Skeleton className="h-44 w-44 rounded-xl" />
      )}

      <p className="qr-hide w-full break-all text-[11px] text-muted">{url ?? '—'}</p>

      {url && (
        <div className="qr-hide flex w-full gap-2">
          <button
            onClick={() => void copyUrl()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-semibold text-ink hover:bg-line/40"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-veg" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
          <button
            disabled={!png}
            onClick={() => png && downloadDataUrl(png, filename)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-semibold text-ink hover:bg-line/40 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            PNG
          </button>
        </div>
      )}
    </div>
  );
}
