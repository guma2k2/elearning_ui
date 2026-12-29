import type { RefObject } from "react";
import { LecturePlayer } from "@/features/learning/components/LecturePlayer";
import { QuizPlayer } from "@/features/learning/components/QuizPlayer";
import { QuizPreview } from "@/features/learning/components/QuizPreview";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type { LearnItem } from "@/types/learning";

interface LessonContentProps {
  slug: string;
  sectionTitle: string;
  item: LearnItem;
  videoRef: RefObject<HTMLVideoElement | null>;
  startSecond: number | undefined;
  onSecondChange: (second: number) => void;
  onPreviousLesson: (() => void) | undefined;
  onNextLesson: (() => void) | undefined;
}

/** The video, text or quiz of a lesson. Needs a key per lesson. */
export function LessonContent({
  slug,
  sectionTitle,
  item,
  videoRef,
  startSecond,
  onSecondChange,
  onPreviousLesson,
  onNextLesson,
}: LessonContentProps) {
  const { learning } = useMessages();
  const isStudent = useIsStudent();

  if (item.type === "quiz") {
    return (
      <section className="border-b">
        <div className="mx-auto max-w-3xl space-y-6 px-4 pb-10 pt-8 sm:px-6">
          {isStudent ? (
            <QuizPlayer
              slug={slug}
              sectionTitle={sectionTitle}
              quiz={item}
              onPreviousLesson={onPreviousLesson}
              onNextLesson={onNextLesson}
            />
          ) : (
            <QuizPreview sectionTitle={sectionTitle} quiz={item} />
          )}
        </div>
      </section>
    );
  }

  if (item.videoId) {
    return (
      <div className="bg-black">
        <div className="mx-auto aspect-video max-h-[640px] w-full">
          <LecturePlayer
            slug={slug}
            lecture={item}
            videoRef={videoRef}
            startSecond={startSecond}
            onSecondChange={onSecondChange}
          />
        </div>
      </div>
    );
  }

  return (
    <article className="border-b px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-[720px] space-y-4 break-words">
        <h1 className="text-3xl font-bold tracking-tight">{item.title}</h1>
        {item.lectureDetails ? (
          <p className="whitespace-pre-line leading-relaxed">
            {item.lectureDetails}
          </p>
        ) : (
          <p className="text-muted-foreground">{learning.emptyLesson}</p>
        )}
      </div>
    </article>
  );
}
