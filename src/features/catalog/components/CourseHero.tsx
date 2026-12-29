"use client";

import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import { useCourseReviewsInfiniteQuery } from "@/features/catalog/api/catalogApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";
import { getAverageRating } from "@/features/catalog/rating";
import { formatDate } from "@/utils/format";

interface CourseHeroProps {
  course: Course;
}

export function CourseHero({ course }: CourseHeroProps) {
  const { levels } = useMessages().course;
  const ratingsQuery = useCourseReviewsInfiniteQuery(course.id);
  const ratingSummary = ratingsQuery.data?.pages[0];
  const breadcrumbs = course.breadcrumb
    ? course.breadcrumb.split("-").map((item) => item.trim()).filter(Boolean)
    : [];

  return (
    <section className="bg-inverse text-inverse-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-4 lg:col-span-2">
          {breadcrumbs.length > 0 && (
            <p className="flex flex-wrap items-center gap-1 text-xs font-medium text-inverse-muted">
              {breadcrumbs.map((crumb, index) => (
                <span
                  key={`${crumb}-${index}`}
                  className="inline-flex items-center gap-1"
                >
                  {index > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                  {crumb}
                </span>
              ))}
            </p>
          )}

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {course.title}
          </h1>

          {course.headline && (
            <p className="text-base text-inverse-muted">{course.headline}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm">
            {ratingsQuery.isPending && (
              <Skeleton className="h-5 w-32 bg-inverse-raised" />
            )}
            {ratingSummary && (
              <StarRating
                rating={getAverageRating(ratingSummary)}
                count={ratingSummary.totalElements}
                size="md"
                onInverse
              />
            )}
            {course.level && (
              <Badge
                variant="secondary"
                className="bg-inverse-raised text-inverse-foreground"
              >
                {levels[course.level]}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-inverse-muted">
            <span>
              Created by{" "}
              <span className="font-medium text-inverse-foreground">
                {course.createdBy}
              </span>
            </span>
            <span>Last updated {formatDate(course.updatedAt)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
