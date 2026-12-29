import { Skeleton } from "@/components/ui/Skeleton";

export function LearningSkeleton() {
  return (
    <div className="flex min-h-screen flex-col" aria-busy="true">
      <div className="flex h-14 items-center justify-between border-b bg-inverse px-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-md bg-inverse-raised" />
          <Skeleton className="h-5 w-64 bg-inverse-raised" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="hidden h-2 w-24 rounded-full bg-inverse-raised sm:block" />
          <Skeleton className="h-8 w-8 rounded-md bg-inverse-raised" />
        </div>
      </div>
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex-1 space-y-4">
          <div className="bg-black p-4">
            <Skeleton className="mx-auto aspect-video w-full max-w-5xl rounded-lg bg-inverse-raised" />
          </div>
          <div className="flex items-center justify-between border-b px-6 py-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-5 w-64" />
            </div>
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>
          <div className="space-y-3 p-6">
            <div className="flex gap-2">
              <Skeleton className="h-8 w-24 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <aside className="hidden w-80 shrink-0 border-l bg-card lg:block xl:w-96">
          <div className="border-b px-4 py-3">
            <Skeleton className="h-5 w-32" />
          </div>
          <div className="divide-y">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="space-y-2 px-4 py-3.5">
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
