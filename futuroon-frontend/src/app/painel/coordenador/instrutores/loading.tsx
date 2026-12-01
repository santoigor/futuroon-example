import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <Skeleton className="h-32 w-full rounded-md" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from(
          { length: 3 },
          (_, idx) => `instructor-stat-${idx + 1}`,
        ).map((key) => (
          <Skeleton key={key} className="h-24 w-full rounded-md" />
        ))}
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 8 }, (_, idx) => `instructor-row-${idx + 1}`).map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>

      <div className="flex items-center justify-between rounded-md border p-4">
        <Skeleton className="h-4 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
    </div>
  );
}
