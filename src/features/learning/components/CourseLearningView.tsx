"use client";

import Link from "next/link";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { useCourseLearnQuery } from "@/features/learning/api/learningApi";
import { LearningScreen } from "@/features/learning/components/LearningScreen";
import { LearningSkeleton } from "@/features/learning/components/LearningSkeleton";
import { useAuthStore } from "@/store/authStore";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { ROUTES } from "@/utils/constants";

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
  const courseQuery = useCourseLearnQuery(slug);
  // The role decides between learning and a preview.
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (courseQuery.isPending || !isHydrated) {
    return <LearningSkeleton />;
  }

  if (courseQuery.isLoadingError) {
    if (!REFUSED_CODES.includes(getApiErrorCode(courseQuery.error))) {
      return (
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-20">
          <LoadErrorAlert
            title="Unable to load this course."
            onRetry={courseQuery.refetch}
          />
          <Button variant="outline" asChild>
            <Link href={ROUTES.MY_LEARNING}>Back to My learning</Link>
          </Button>
        </div>
      );
    }
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">Unable to load course</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(courseQuery.error)}
        </p>
        <Button asChild>
          <Link href={ROUTES.MY_LEARNING}>Back to My learning</Link>
        </Button>
      </div>
    );
  }

  return <LearningScreen slug={slug} data={courseQuery.data} />;
}
