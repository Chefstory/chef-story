import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import type { ResolvedTable } from '@/types/domain';

/** Resolve a scanned QR token to its table, or null if the token is unknown/inactive. */
export async function resolveTable(token: string): Promise<ResolvedTable | null> {
  const { data, error } = await supabase.rpc('resolve_table', { p_token: token });
  if (error) throw new AppError('TABLE_RESOLVE_FAILED', error.message);

  const row = (data ?? [])[0];
  if (!row) return null;

  return {
    tableId: row.table_id,
    floor: row.floor_number,
    tableNumber: row.table_number,
    label: row.label,
    token,
  };
}
