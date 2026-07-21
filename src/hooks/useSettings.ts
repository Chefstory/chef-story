import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants';
import { getSettings } from '@/services/settings.service';

export function useSettings() {
  return useQuery({ queryKey: QUERY_KEYS.settings, queryFn: getSettings, staleTime: 5 * 60_000 });
}
