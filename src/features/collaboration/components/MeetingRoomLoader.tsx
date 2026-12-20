"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

const MeetingRoomClient = dynamic(
  () =>
    import("@/features/collaboration/components/MeetingRoomClient").then(
      (mod) => mod.MeetingRoomClient
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen flex-col bg-slate-950" aria-busy="true">
        <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
          <Skeleton className="h-5 w-44 bg-slate-800" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20 rounded-md bg-slate-800" />
            <Skeleton className="h-8 w-20 rounded-md bg-slate-800" />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <Skeleton className="aspect-video w-full max-w-4xl rounded-2xl bg-slate-800" />
        </div>
        <div className="flex items-center justify-center gap-3 border-t border-slate-800 py-4">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-11 w-11 rounded-full bg-slate-800" />
          ))}
          <Skeleton className="h-11 w-24 rounded-full bg-slate-800" />
        </div>
      </div>
    ),
  }
);

export function MeetingRoomLoader({ meetingId }: { meetingId: string }) {
  return <MeetingRoomClient meetingId={meetingId} />;
}
