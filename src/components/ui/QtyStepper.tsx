import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

interface QtyStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'md';
}

export function QtyStepper({ quantity, onIncrement, onDecrement, size = 'md' }: QtyStepperProps) {
  const box = size === 'sm' ? 'h-8' : 'h-9';
  const btn = size === 'sm' ? 'w-8' : 'w-9';
  return (
    <div className={cn('inline-flex items-center rounded-lg border border-brick bg-surface', box)}>
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className={cn('grid h-full place-items-center text-brick active:scale-90', btn)}
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <span className="min-w-6 text-center text-sm font-bold text-brick tabular-nums">{quantity}</span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className={cn('grid h-full place-items-center text-brick active:scale-90', btn)}
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
