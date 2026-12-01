import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <div className="rounded-md border p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        {Array.from({ length: 8 }, (_, idx) => `volunteer-row-${idx + 1}`).map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>
    </div>
  );
}
