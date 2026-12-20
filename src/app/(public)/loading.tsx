import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

export default function PublicLoading() {
  return (
    <div>
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <Skeleton key={idx} className="h-4 w-24 rounded-full" />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border bg-card p-6 md:grid-cols-2 md:p-10">
          <div className="space-y-4">
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="h-10 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-11 w-36 rounded-md" />
              <Skeleton className="h-11 w-32 rounded-md" />
            </div>
          </div>
          <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <CardGridSkeleton count={4} />
        </div>
      </div>
    </div>
  );
}
