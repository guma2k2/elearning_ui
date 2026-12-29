"use client";

import Link from "next/link";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { DetailLayoutSkeleton } from "@/components/skeletons/DetailLayoutSkeleton";
import { Button } from "@/components/ui/Button";
import { useCourseDetailQuery } from "@/features/catalog/api/catalogApi";
import {
  CourseBuyBar,
  CourseBuyBox,
} from "@/features/catalog/components/CourseBuyBox";
import { CourseDetails } from "@/features/catalog/components/CourseDetails";
import { CourseHero } from "@/features/catalog/components/CourseHero";
import { useCourseBuying } from "@/features/catalog/hooks/useCourseBuying";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { Course } from "@/types/course";
import { ROUTES } from "@/utils/constants";

function CoursePageContent({ course }: { course: Course }) {
  const { buying: buyingTexts } = useMessages();
  const buying = useCourseBuying(course);

  return (
    <div className="max-lg:**:scroll-mb-24">
      <CourseHero course={course} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_384px] lg:px-8 lg:pb-[72px] lg:pt-12">
        <aside
          aria-label={buyingTexts.label}
          className="-mx-4 sm:-mx-6 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:-mt-72"
        >
          <div className="lg:sticky lg:top-[88px]">
            <CourseBuyBox course={course} buying={buying} />
          </div>
        </aside>
        <CourseDetails course={course} />
      </div>
      <CourseBuyBar course={course} buying={buying} />
    </div>
  );
}

interface CourseDetailViewProps {
  courseId: number;
}

export function CourseDetailView({ courseId }: CourseDetailViewProps) {
  const { apiErrors, common, coursePage } = useMessages();
  const courseQuery = useCourseDetailQuery(courseId);

  if (courseQuery.isPending) {
    return <DetailLayoutSkeleton />;
  }

  if (courseQuery.isLoadingError) {
    if (getApiErrorCode(courseQuery.error) !== API_ERROR_CODES.COURSE_NOT_FOUND) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-20">
          <LoadErrorAlert
            title={coursePage.loadFailed}
            onRetry={courseQuery.refetch}
          />
        </div>
      );
    }
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">{coursePage.notFoundTitle}</h1>
        <p className="text-sm text-muted-foreground">
          {apiErrors.course_not_found}
        </p>
        <Button asChild>
          <Link href={ROUTES.HOME}>{common.backToHome}</Link>
        </Button>
      </div>
    );
  }

  return <CoursePageContent course={courseQuery.data} />;
}
