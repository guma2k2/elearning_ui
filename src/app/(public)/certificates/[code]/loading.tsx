import { Skeleton } from "@/components/ui/Skeleton";

export default function CertificateLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <Skeleton className="h-20 rounded-lg" />
      <Skeleton className="h-[560px] rounded-xl" />
    </div>
  );
}
