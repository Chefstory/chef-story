import { useMemo, useState } from 'react';
import { Printer, QrCode as QrCodeIcon, TriangleAlert } from 'lucide-react';
import { useTableQrCodes } from '@/hooks/useTableQrCodes';
import { useSettings } from '@/hooks/useSettings';
import { QrCard } from '@/components/admin/QrCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { FullPageState } from '@/components/common/FullPageState';

const ALL_FLOORS = 'all';

export function QrCodes() {
  const { data: tables, isLoading, isError } = useTableQrCodes();
  const { data: settings } = useSettings();
  const [floor, setFloor] = useState<string>(ALL_FLOORS);

  const all = useMemo(() => tables ?? [], [tables]);
  const floors = useMemo(() => {
    const byNumber = new Map<number, string>();
    for (const t of all) byNumber.set(t.floor, t.floorName ?? `Floor ${t.floor}`);
    return [...byNumber.entries()].sort((a, b) => a[0] - b[0]);
  }, [all]);
  const visible = floor === ALL_FLOORS ? all : all.filter((t) => t.floor === Number(floor));

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-72 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <FullPageState
        icon={TriangleAlert}
        title="Couldn't load tables"
        message="Check your connection and try again."
      />
    );
  }

  if (all.length === 0) {
    return (
      <FullPageState
        icon={QrCodeIcon}
        title="No tables yet"
        message="Add active tables in Supabase and their QR codes will show up here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="qr-hide flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-ink">Table QR codes</h2>
          <p className="text-xs text-muted">
            {visible.length} table{visible.length === 1 ? '' : 's'} · scan opens the menu for that table
          </p>
        </div>
        <Button size="sm" variant="dark" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden />
          Print
        </Button>
      </div>

      {floors.length > 1 && (
        <div className="qr-hide flex gap-2 overflow-x-auto no-scrollbar">
          {[[ALL_FLOORS, 'All floors'] as const, ...floors.map(([n, name]) => [String(n), name] as const)].map(
            ([value, name]) => (
              <button
                key={value}
                onClick={() => setFloor(value)}
                className={
                  'shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ' +
                  (floor === value
                    ? 'bg-ink text-paper'
                    : 'bg-surface text-ink border border-line hover:bg-line/40')
                }
              >
                {name}
              </button>
            ),
          )}
        </div>
      )}

      <div className="qr-grid grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visible.map((t) => (
          <QrCard key={t.tableId} table={t} caption={settings?.restaurantName} />
        ))}
      </div>
    </div>
  );
}
