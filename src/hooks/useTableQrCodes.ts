import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants';
import { getTableQrCodes } from '@/services/qr.service';

/** Tables + their active QR tokens. Tokens rarely change, so this stays fresh for a while. */
export function useTableQrCodes() {
  return useQuery({
    queryKey: QUERY_KEYS.tableQrCodes,
    queryFn: getTableQrCodes,
    staleTime: 5 * 60 * 1000,
  });
}
