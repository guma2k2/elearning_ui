"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useCourseLearnQuery } from "@/features/learning/api/learningApi";
import { LearningScreen } from "@/features/learning/components/LearningScreen";
import { LearningSkeleton } from "@/features/learning/components/LearningSkeleton";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface CourseLearningViewProps {
  slug: string;
}

export function CourseLearningView({ slug }: CourseLearningViewProps) {
  const courseQuery = useCourseLearnQuery(slug);
  // The role decides between learning and a preview.
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (courseQuery.isLoading || !isHydrated) {
    return <LearningSkeleton />;
  }

  if (!courseQuery.data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">Unable to load course</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(courseQuery.error)}
        </p>
        <Button asChild>
          <Link href={ROUTES.MY_LEARNING}>Back to My Learning</Link>
        </Button>
      </div>
    );
  }

  return <LearningScreen slug={slug} data={courseQuery.data} />;
}
