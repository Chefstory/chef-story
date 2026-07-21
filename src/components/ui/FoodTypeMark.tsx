import { cn } from '@/lib/cn';
import type { FoodType } from '@/types/domain';

const TONE: Record<FoodType, { border: string; dot: string; label: string }> = {
  veg: { border: 'border-veg', dot: 'bg-veg', label: 'Vegetarian' },
  non_veg: { border: 'border-nonveg', dot: 'bg-nonveg', label: 'Non-vegetarian' },
  egg: { border: 'border-egg', dot: 'bg-egg', label: 'Contains egg' },
};

/** FSSAI-style veg/non-veg/egg indicator. */
export function FoodTypeMark({ type, className }: { type: FoodType; className?: string }) {
  const tone = TONE[type];
  return (
    <span
      role="img"
      aria-label={tone.label}
      title={tone.label}
      className={cn(
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-surface',
        tone.border,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', tone.dot)} />
    </span>
  );
}
