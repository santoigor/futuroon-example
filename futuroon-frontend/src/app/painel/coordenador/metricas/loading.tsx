import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>

      <Skeleton className="h-32 w-full" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {["metric-1", "metric-2", "metric-3", "metric-4"].map((key) => (
          <Skeleton key={key} className="h-28 w-full" />
        ))}
      </div>

      <Skeleton className="h-72 w-full" />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {["status-1", "status-2", "status-3", "status-4"].map((key) => (
          <Skeleton key={key} className="h-32 w-full" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  );
}
