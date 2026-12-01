import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {["instructor-card-1", "instructor-card-2", "instructor-card-3"].map(
          (key) => (
            <Skeleton key={key} className="h-44 w-full" />
          ),
        )}
      </div>

      <div className="space-y-3 rounded-md border p-4">
        {["instructor-row-1", "instructor-row-2", "instructor-row-3"].map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>
    </div>
  );
}
