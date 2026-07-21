import { Skeleton } from '@/components/ui/Skeleton';

export function MenuSkeleton() {
  return (
    <div className="px-4 py-4">
      <Skeleton className="mb-4 h-6 w-40" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-surface p-3.5 shadow-soft">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-2 h-3 w-4/5" />
            <Skeleton className="mt-3 h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
