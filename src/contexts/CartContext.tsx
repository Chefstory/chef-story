import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/constants';
import type { CartLine, MenuItem, MenuVariant, PlaceOrderItem } from '@/types/domain';

interface CartContextValue {
  lines: CartLine[];
  remark: string;
  itemCount: number;
  subtotal: number;
  addItem: (item: MenuItem, variant: MenuVariant) => void;
  increment: (itemId: string, variantId: string) => void;
  decrement: (itemId: string, variantId: string) => void;
  removeLine: (itemId: string, variantId: string) => void;
  setRemark: (remark: string) => void;
  clear: () => void;
  toOrderItems: () => PlaceOrderItem[];
}

const CartContext = createContext<CartContextValue | null>(null);

const lineKey = (itemId: string, variantId: string) => `${itemId}:${variantId}`;

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() =>
    readStored<CartLine[]>(STORAGE_KEYS.cart, []),
  );
  const [remark, setRemarkState] = useState<string>(() =>
    readStored<string>(STORAGE_KEYS.cartRemark, ''),
  );

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(lines));
  }, [lines]);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.cartRemark, JSON.stringify(remark));
  }, [remark]);

  const addItem = useCallback((item: MenuItem, variant: MenuVariant) => {
    setLines((prev) => {
      const key = lineKey(item.id, variant.id);
      const existing = prev.find((l) => lineKey(l.itemId, l.variantId) === key);
      if (existing) {
        return prev.map((l) =>
          lineKey(l.itemId, l.variantId) === key ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          itemName: item.name,
          variantId: variant.id,
          variantLabel: variant.label,
          unitPrice: variant.price,
          foodType: item.foodType,
          quantity: 1,
        },
      ];
    });
  }, []);

  const increment = useCallback((itemId: string, variantId: string) => {
    const key = lineKey(itemId, variantId);
    setLines((prev) =>
      prev.map((l) =>
        lineKey(l.itemId, l.variantId) === key ? { ...l, quantity: l.quantity + 1 } : l,
      ),
    );
  }, []);

  const decrement = useCallback((itemId: string, variantId: string) => {
    const key = lineKey(itemId, variantId);
    setLines((prev) =>
      prev
        .map((l) =>
          lineKey(l.itemId, l.variantId) === key ? { ...l, quantity: l.quantity - 1 } : l,
        )
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const removeLine = useCallback((itemId: string, variantId: string) => {
    const key = lineKey(itemId, variantId);
    setLines((prev) => prev.filter((l) => lineKey(l.itemId, l.variantId) !== key));
  }, []);

  const setRemark = useCallback((next: string) => setRemarkState(next), []);

  const clear = useCallback(() => {
    setLines([]);
    setRemarkState('');
  }, []);

  const toOrderItems = useCallback(
    (): PlaceOrderItem[] =>
      lines.map((l) => ({ item_id: l.itemId, variant_id: l.variantId, quantity: l.quantity })),
    [lines],
  );

  const itemCount = useMemo(() => lines.reduce((n, l) => n + l.quantity, 0), [lines]);
  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
    [lines],
  );

  const value = useMemo(
    () => ({
      lines,
      remark,
      itemCount,
      subtotal,
      addItem,
      increment,
      decrement,
      removeLine,
      setRemark,
      clear,
      toOrderItems,
    }),
    [
      lines,
      remark,
      itemCount,
      subtotal,
      addItem,
      increment,
      decrement,
      removeLine,
      setRemark,
      clear,
      toOrderItems,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
