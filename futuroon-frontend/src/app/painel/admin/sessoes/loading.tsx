import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-4 w-96" />
      </div>

      <div className="space-y-3 rounded-md border p-4">
        {Array.from({ length: 8 }, (_, idx) => `session-row-${idx + 1}`).map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>
    </div>
  );
}
