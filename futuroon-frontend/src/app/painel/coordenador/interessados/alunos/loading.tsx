import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 8 }, (_, idx) => `interested-row-${idx + 1}`).map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>
    </div>
  );
}
