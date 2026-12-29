import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

export default function PublicLoading() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 pb-[72px] pt-8 sm:px-6 lg:px-8">
      <Skeleton className="h-[420px] rounded-xl lg:h-[340px]" />
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <CardGridSkeleton />
      </div>
    </div>
  );
}
