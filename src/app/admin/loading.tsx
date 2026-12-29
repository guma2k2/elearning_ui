import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-10 w-32 rounded-md" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-72 rounded-md" />
        <Skeleton className="h-10 w-24 rounded-md" />
      </div>
      <ListCardsSkeleton count={4} />
    </div>
  );
}
