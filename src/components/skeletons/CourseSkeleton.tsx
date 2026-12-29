import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

/** The editor or the check page of a course. */
export function CourseSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-72 max-w-full" />
      </div>
      <Skeleton className="h-11 w-full" />
      <FormCardSkeleton fields={6} className="max-w-3xl" />
    </div>
  );
}
