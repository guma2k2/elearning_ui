import { useRef, useState, type RefObject } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useVideoLinkQuery } from "@/features/learning/api/learningApi";
import { useLectureProgress } from "@/features/learning/hooks/useLectureProgress";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { LearnLecture } from "@/types/learning";

interface LecturePlayerProps {
  slug: string;
  lecture: LearnLecture;
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Plays from here, instead of waiting at the saved position. */
  startSecond: number | undefined;
  onSecondChange: (second: number) => void;
}

export function LecturePlayer({
  slug,
  lecture,
  videoRef,
  startSecond,
  onSecondChange,
}: LecturePlayerProps) {
  const { apiErrors, learning } = useMessages();
  const isStudent = useIsStudent();
  const linkQuery = useVideoLinkQuery(lecture.id);
  const { track, save, saveRegularly } = useLectureProgress(
    slug,
    lecture,
    isStudent
  );
  // Where a newly loaded video has to continue. Null while the video is ready.
  const resumeRef = useRef<{ second: number; play: boolean } | null>({
    second: startSecond ?? lecture.watchingSecond,
    play: startSecond !== undefined,
  });
  const failedAtRef = useRef<number | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const handleLoaded = (video: HTMLVideoElement) => {
    const resume = resumeRef.current;
    if (!resume) return;
    video.currentTime = resume.second;
    resumeRef.current = null;
    track(video);
    onSecondChange(video.currentTime);
    if (resume.play) {
      void video.play().catch(() => undefined);
    } else if (!video.paused) {
      save({ isStart: true });
    }
  };

  const handleTimeUpdate = (video: HTMLVideoElement) => {
    if (resumeRef.current) return;
    track(video);
    onSecondChange(video.currentTime);
    if (!video.paused) {
      saveRegularly();
    }
  };

  const handleChange = (video: HTMLVideoElement, isStart = false) => {
    if (resumeRef.current) return;
    track(video);
    save({ isStart });
  };

  // The link has probably expired, so the first error gets a new one.
  // Another error at the same position has a different cause.
  const handleError = (video: HTMLVideoElement) => {
    const resume = resumeRef.current ?? {
      second: video.currentTime,
      play: false,
    };
    resumeRef.current = {
      second: resume.second,
      play: resume.play || !video.paused,
    };
    if (failedAtRef.current === Math.floor(resume.second)) {
      setHasFailed(true);
      return;
    }
    failedAtRef.current = Math.floor(resume.second);
    void linkQuery.refetch();
  };

  const handleRetry = () => {
    failedAtRef.current = null;
    setHasFailed(false);
    void linkQuery.refetch();
  };

  if (linkQuery.isFetching) {
    return (
      <Skeleton className="h-full w-full rounded-none bg-inverse-raised" />
    );
  }

  if (hasFailed || !linkQuery.data || linkQuery.isError) {
    return (
      <div className="flex h-full flex-col justify-center p-6">
        <LoadErrorAlert
          title={getApiErrorMessage(
            linkQuery.error,
            learning.videoFailed,
            apiErrors
          )}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      src={linkQuery.data.url}
      controls
      aria-label={lecture.title}
      className="h-full w-full"
      onLoadedMetadata={(event) => handleLoaded(event.currentTarget)}
      onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget)}
      onPlay={(event) => handleChange(event.currentTarget, true)}
      onPause={(event) => handleChange(event.currentTarget)}
      onSeeked={(event) => handleChange(event.currentTarget)}
      onEnded={(event) => handleChange(event.currentTarget)}
      onError={(event) => handleError(event.currentTarget)}
    />
  );
}
