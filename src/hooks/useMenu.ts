import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants';
import { getMenu } from '@/services/menu.service';

/** Cached customer menu. */
export function useMenu() {
  return useQuery({
    queryKey: QUERY_KEYS.menu,
    queryFn: getMenu,
  });
}
