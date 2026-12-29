import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useVideoLinkQuery } from "@/hooks/useVideoLinkQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { LectureItem } from "@/types/course";

export function CheckVideo({ lecture }: { lecture: LectureItem }) {
  const { apiErrors, learning } = useMessages();
  const { data, error, isFetching, refetch } = useVideoLinkQuery(lecture.id);
  const [hasFailed, setHasFailed] = useState(false);

  if (isFetching) return <Skeleton className="aspect-video w-full" />;
  if (hasFailed || error || !data) {
    return (
      <LoadErrorAlert
        title={getApiErrorMessage(error, learning.videoFailed, apiErrors)}
        onRetry={() => {
          setHasFailed(false);
          void refetch();
        }}
      />
    );
  }
  return (
    <video
      src={data.url}
      controls
      preload="metadata"
      aria-label={lecture.title}
      className="aspect-video w-full rounded-lg bg-black"
      onError={() => setHasFailed(true)}
    />
  );
}
