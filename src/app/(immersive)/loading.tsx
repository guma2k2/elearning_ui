import { Skeleton } from "@/components/ui/Skeleton";

export default function ImmersiveLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex h-14 items-center justify-between border-b bg-background px-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
      <div className="flex-1 p-6">
        <Skeleton className="mx-auto aspect-video w-full max-w-5xl rounded-xl" />
      </div>
    </div>
  );
}
