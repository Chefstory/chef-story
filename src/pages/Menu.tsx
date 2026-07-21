import { useEffect, useRef, useState } from 'react';
import { QrCode, TriangleAlert, UtensilsCrossed } from 'lucide-react';
import { useMenu } from '@/hooks/useMenu';
import { useTable } from '@/contexts/TableContext';
import { CategoryNav } from '@/components/menu/CategoryNav';
import { MenuItemCard } from '@/components/menu/MenuItemCard';
import { MenuSkeleton } from '@/components/menu/MenuSkeleton';
import { CartBar } from '@/components/cart/CartBar';
import { CartSheet } from '@/components/cart/CartSheet';
import { AddOnBanner } from '@/components/cart/AddOnBanner';
import { useAddOnSession } from '@/hooks/useAddOnSession';
import { FullPageState } from '@/components/common/FullPageState';

export function Menu() {
  const { table } = useTable();
  const { addOn, cancel: cancelAddOn } = useAddOnSession();
  const { data: categories, isLoading, isError } = useMenu();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Highlight the category currently in view.
  useEffect(() => {
    if (!categories || categories.length === 0) return;
    setActiveId((prev) => prev ?? categories[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActiveId(top.target.id.replace('cat-', ''));
      },
      { rootMargin: '-120px 0px -70% 0px', threshold: 0 },
    );

    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [categories]);

  const scrollToCategory = (id: string) => {
    setActiveId(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!table) {
    return (
      <FullPageState
        icon={QrCode}
        title="Scan your table QR"
        message="Please scan the QR code on your table to start ordering."
      />
    );
  }

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Floor {table.floor} · {table.label ?? `Table ${table.tableNumber}`}
        </p>
        <h1 className="font-display text-lg font-extrabold text-ink">Chef Story Café</h1>
      </header>

      {addOn && <AddOnBanner addOn={addOn} onCancel={cancelAddOn} />}

      {isLoading && <MenuSkeleton />}

      {isError && (
        <FullPageState
          icon={TriangleAlert}
          title="Couldn't load the menu"
          message="Please check your connection and try again."
        />
      )}

      {!isLoading && !isError && (!categories || categories.length === 0) && (
        <FullPageState icon={UtensilsCrossed} title="Menu is being updated" />
      )}

      {categories && categories.length > 0 && (
        <>
          <CategoryNav categories={categories} activeId={activeId} onSelect={scrollToCategory} />

          <main className="space-y-6 px-4 py-4">
            {categories.map((category) => (
              <section
                key={category.id}
                id={`cat-${category.id}`}
                ref={(el) => {
                  sectionRefs.current[category.id] = el;
                }}
                className="scroll-mt-28"
              >
                <h2 className="mb-2.5 font-display text-base font-bold text-ink">{category.name}</h2>
                <div className="space-y-2.5">
                  {category.items.map((item) => (
                    <MenuItemCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))}
          </main>

          <CartBar onOpen={() => setCartOpen(true)} />
          <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
      )}
    </div>
  );
}
