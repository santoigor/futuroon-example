import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="space-y-3 rounded-md border p-4">
        {["class-row-1", "class-row-2", "class-row-3", "class-row-4"].map(
          (key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ),
        )}
      </div>
    </div>
  );
}
