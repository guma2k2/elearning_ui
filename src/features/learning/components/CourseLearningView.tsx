"use client";

import Link from "next/link";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { useCourseLearnQuery } from "@/features/learning/api/learningApi";
import { learningKeys } from "@/features/learning/api/learningKeys";
import { LearningScreen } from "@/features/learning/components/LearningScreen";
import { LearningSkeleton } from "@/features/learning/components/LearningSkeleton";
import { useLearningExit } from "@/features/learning/hooks/useLearningExit";
import { useLinkedQuestion } from "@/hooks/useLinkedQuestion";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";

// Loading the course again would not change these answers.
const REFUSED_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.COURSE_NOT_FOUND,
  API_ERROR_CODES.COURSE_NOT_ENROLLED,
  API_ERROR_CODES.UNAUTHORIZED,
];

interface CourseLearningViewProps {
  slug: string;
}

export function CourseLearningView({ slug }: CourseLearningViewProps) {
  const { apiErrors, learning } = useMessages();
  const exit = useLearningExit();
  const courseQuery = useCourseLearnQuery(slug);
  // The role decides between learning and a preview.
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const linkedQuestion = useLinkedQuestion(
    learningKeys.allQuestions(),
    courseQuery.data?.course.sections
  );

  if (courseQuery.isPending || !isHydrated) {
    return <LearningSkeleton />;
  }

  if (courseQuery.isLoadingError) {
    if (!REFUSED_CODES.includes(getApiErrorCode(courseQuery.error))) {
      return (
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-20">
          <LoadErrorAlert
            title={learning.loadFailed}
            onRetry={courseQuery.refetch}
          />
          <Button variant="outline" asChild>
            <Link href={exit.href}>{exit.label}</Link>
          </Button>
        </div>
      );
    }
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">{learning.loadFailed}</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(courseQuery.error, undefined, apiErrors)}
        </p>
        <Button asChild>
          <Link href={exit.href}>{exit.label}</Link>
        </Button>
      </div>
    );
  }

  // Its lesson is not known yet, and another one would start to play.
  if (linkedQuestion?.status === "loading") {
    return <LearningSkeleton />;
  }

  return (
    <LearningScreen
      // Starts at the lesson of the question, also when it is found only later.
      key={`${linkedQuestion?.id}-${linkedQuestion?.status === "failed"}`}
      slug={slug}
      data={courseQuery.data}
      linkedQuestion={linkedQuestion}
    />
  );
}
