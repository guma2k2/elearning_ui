import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

interface DetailLayoutSkeletonProps {
  showDarkHero?: boolean;
}

export function DetailLayoutSkeleton({
  showDarkHero = false,
}: DetailLayoutSkeletonProps) {
  return (
    <div aria-busy="true" aria-label="Loading page details">
      {showDarkHero && (
        <section className="bg-inverse">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-4">
              <Skeleton className="h-3.5 w-48 bg-inverse-raised" />
              <Skeleton className="h-8 w-5/6 bg-inverse-raised" />
              <Skeleton className="h-4 w-full bg-inverse-raised" />
              <Skeleton className="h-4 w-2/3 bg-inverse-raised" />
              <div className="flex gap-3 pt-1">
                <Skeleton className="h-5 w-28 bg-inverse-raised" />
                <Skeleton className="h-5 w-20 bg-inverse-raised" />
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="space-y-3 p-6">
              <Skeleton className="h-6 w-48" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </CardContent>
          </Card>

          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="divide-y">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <Card className="overflow-hidden">
            <Skeleton className="aspect-video w-full rounded-none" />
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-11 w-full rounded-md" />
              <Skeleton className="h-11 w-full rounded-md" />
              <div className="space-y-2 border-t pt-4">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3.5 w-48" />
                <Skeleton className="h-3.5 w-40" />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
