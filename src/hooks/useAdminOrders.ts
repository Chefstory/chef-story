import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/api/supabase';
import { QUERY_KEYS } from '@/constants';
import { getOrders } from '@/services/admin.service';

/** Live orders: cached query + Realtime refresh on any change to orders. */
export function useAdminOrders() {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.adminOrders });
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qc]);

  return useQuery({ queryKey: QUERY_KEYS.adminOrders, queryFn: () => getOrders() });
}
