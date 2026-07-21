import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/constants';
import type { ResolvedTable } from '@/types/domain';

interface TableContextValue {
  table: ResolvedTable | null;
  setTable: (table: ResolvedTable) => void;
  clearTable: () => void;
}

const TableContext = createContext<TableContextValue | null>(null);

function readStoredTable(): ResolvedTable | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.table);
    return raw ? (JSON.parse(raw) as ResolvedTable) : null;
  } catch {
    return null;
  }
}

export function TableProvider({ children }: { children: ReactNode }) {
  const [table, setTableState] = useState<ResolvedTable | null>(readStoredTable);

  const setTable = useCallback((next: ResolvedTable) => {
    sessionStorage.setItem(STORAGE_KEYS.table, JSON.stringify(next));
    setTableState(next);
  }, []);

  const clearTable = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEYS.table);
    setTableState(null);
  }, []);

  const value = useMemo(
    () => ({ table, setTable, clearTable }),
    [table, setTable, clearTable],
  );

  return <TableContext.Provider value={value}>{children}</TableContext.Provider>;
}

export function useTable(): TableContextValue {
  const ctx = useContext(TableContext);
  if (!ctx) throw new Error('useTable must be used within a TableProvider');
  return ctx;
}
