"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

const ChatRoomClient = dynamic(
  () =>
    import("@/features/collaboration/components/ChatRoomClient").then(
      (mod) => mod.ChatRoomClient
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="mx-auto flex h-screen max-w-4xl flex-col gap-4 px-4 py-4"
        aria-busy="true"
      >
        <div className="flex items-center justify-between border-b pb-3">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-6 w-24 rounded-md" />
        </div>
        <div className="flex-1 space-y-3 rounded-xl border bg-card p-4">
          <Skeleton className="h-14 w-2/3 rounded-lg" />
          <Skeleton className="ml-auto h-14 w-1/2 rounded-lg" />
          <Skeleton className="h-14 w-3/5 rounded-lg" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-10 w-44 rounded-md" />
          <Skeleton className="h-10 flex-1 rounded-md" />
          <Skeleton className="h-10 w-24 rounded-md" />
        </div>
      </div>
    ),
  }
);

export function ChatRoomLoader({ roomId }: { roomId: string }) {
  return <ChatRoomClient roomId={roomId} />;
}
