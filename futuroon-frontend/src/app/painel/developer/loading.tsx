import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-96" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          "developer-metric-1",
          "developer-metric-2",
          "developer-metric-3",
          "developer-metric-4",
          "developer-metric-5",
          "developer-metric-6",
        ].map((key) => (
          <Skeleton key={key} className="h-28 w-full" />
        ))}
      </div>

      <Skeleton className="h-72 w-full" />
    </div>
  );
}
