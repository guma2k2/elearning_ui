"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

const WhiteboardClient = dynamic(
  () =>
    import("@/features/collaboration/components/WhiteboardClient").then(
      (mod) => mod.WhiteboardClient
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen flex-col bg-muted/30" aria-busy="true">
        <div className="flex h-14 items-center justify-between border-b bg-background px-4">
          <Skeleton className="h-6 w-32" />
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((idx) => (
              <Skeleton key={idx} className="h-6 w-6 rounded-full" />
            ))}
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        </div>
        <div className="flex-1 p-4">
          <Skeleton className="h-[calc(100vh-7rem)] w-full rounded-xl" />
        </div>
      </div>
    ),
  }
);

export function WhiteboardLoader() {
  return <WhiteboardClient />;
}
