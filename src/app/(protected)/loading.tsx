import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ProtectedLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <CardGridSkeleton count={4} />
    </div>
  );
}
