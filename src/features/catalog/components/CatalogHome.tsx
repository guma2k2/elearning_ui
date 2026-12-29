"use client";

import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMyLearningPreviewQuery } from "@/features/catalog/api/catalogApi";
import {
  BestSellers,
  CategoryCourses,
} from "@/features/catalog/components/HomeCourses";
import { HomeLearning } from "@/features/catalog/components/HomeLearning";
import { HomeWelcome } from "@/features/catalog/components/HomeWelcome";
import { useHasMounted } from "@/hooks/useHasMounted";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore, useIsStudent } from "@/store/authStore";

export function CatalogHome() {
  const { course, home } = useMessages();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isStudent = useIsStudent();
  const learningQuery = useMyLearningPreviewQuery(isStudent);
  const categoriesQuery = useParentCategoriesQuery();
  const hasMounted = useHasMounted();
  const firstCategory = hasMounted
    ? categoriesQuery.data?.[0]?.name
    : undefined;

  const isStartPending = !isHydrated || (isStudent && learningQuery.isPending);
  const learningItems = learningQuery.data ?? [];
  const showsWelcome =
    !isStartPending &&
    !learningQuery.isLoadingError &&
    learningItems.length === 0;

  return (
    <>
      {showsWelcome && <HomeWelcome />}
      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 pb-[72px] pt-8 sm:px-6 lg:px-8">
        {isStartPending && (
          <Skeleton className="h-[420px] rounded-xl lg:h-[340px]" />
        )}
        {learningQuery.isLoadingError && (
          <LoadErrorAlert
            title={home.myCoursesFailed}
            onRetry={learningQuery.refetch}
          />
        )}
        {learningItems.length > 0 && <HomeLearning items={learningItems} />}
        <BestSellers />
        {firstCategory && <CategoryCourses category={firstCategory} />}
        {hasMounted && categoriesQuery.isLoadingError && (
          <LoadErrorAlert
            title={course.coursesFailed}
            onRetry={categoriesQuery.refetch}
          />
        )}
      </div>
    </>
  );
}
