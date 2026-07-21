import QRCode from 'qrcode';
import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import type { TableQrCode } from '@/types/domain';

interface TableQueryRow {
  id: string;
  table_number: number;
  label: string | null;
  floors: { floor_number: number; name: string | null } | null;
  qr_tokens: { token: string; is_active: boolean }[];
}

/** The customer URL a scanner lands on for a given table token. */
export function tableUrl(token: string): string {
  return new URL(`/t/${token}`, window.location.origin).toString();
}

/** Active tables with their current QR token, ordered by floor then table number. */
export async function getTableQrCodes(): Promise<TableQrCode[]> {
  const { data, error } = await supabase
    .from('restaurant_tables')
    .select('id, table_number, label, floors ( floor_number, name ), qr_tokens ( token, is_active )')
    .eq('is_active', true)
    .order('table_number', { ascending: true })
    .returns<TableQueryRow[]>();

  if (error) throw new AppError('TABLES_LOAD_FAILED', error.message);

  return (data ?? [])
    .map((t) => {
      const active = (t.qr_tokens ?? []).find((q) => q.is_active);
      return {
        tableId: t.id,
        floor: t.floors?.floor_number ?? 0,
        floorName: t.floors?.name ?? null,
        tableNumber: t.table_number,
        label: t.label,
        token: active?.token ?? null,
        url: active ? tableUrl(active.token) : null,
      };
    })
    // Floor lives on the joined row, so PostgREST can't order by it — sort here.
    .sort((a, b) => a.floor - b.floor || a.tableNumber - b.tableNumber);
}

const QR_OPTIONS = {
  errorCorrectionLevel: 'M',
  margin: 2,
  color: { dark: '#1A1A1A', light: '#FFFFFF' },
} as const;

/** Render a QR for `url` as a PNG data URL at the given pixel width. */
export async function renderQrPng(url: string, width = 512): Promise<string> {
  try {
    return await QRCode.toDataURL(url, { ...QR_OPTIONS, width });
  } catch (e) {
    throw new AppError('QR_RENDER_FAILED', e instanceof Error ? e.message : 'Could not render the QR code.');
  }
}

/** Trigger a browser download of a data URL under `filename`. */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
