import type { RefObject } from "react";
import { LecturePlayer } from "@/features/learning/components/LecturePlayer";
import { QuizPlayer } from "@/features/learning/components/QuizPlayer";
import { QuizPreview } from "@/features/learning/components/QuizPreview";
import { EnglishContent } from "@/i18n/EnglishContent";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type { LearnItem } from "@/types/learning";

interface LessonContentProps {
  slug: string;
  item: LearnItem;
  videoRef: RefObject<HTMLVideoElement | null>;
  onSecondChange: (second: number) => void;
}

/** The video, text or quiz of a lesson. Needs a key per lesson. */
export function LessonContent({
  slug,
  item,
  videoRef,
  onSecondChange,
}: LessonContentProps) {
  const { learning } = useMessages();
  const isStudent = useIsStudent();

  if (item.type === "quiz") {
    return (
      <EnglishContent>
        <section className="border-b px-4 py-8 sm:px-6">
          {isStudent ? (
            <QuizPlayer slug={slug} quiz={item} />
          ) : (
            <QuizPreview quiz={item} />
          )}
        </section>
      </EnglishContent>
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
