"use client";

import Link from "next/link";
import { CourseFacts } from "@/components/CourseFacts";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CourseListItem } from "@/types/course";
import { courseDetailRoute } from "@/utils/constants";

/** Shared with the skeleton. On phones the price goes below the text. */
export const RESULT_GRID_CLASS =
  "grid grid-cols-[112px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-1 py-5 sm:grid-cols-[224px_minmax(0,1fr)_auto] sm:gap-5";

interface CourseSearchResultProps {
  course: CourseListItem;
}

export function CourseSearchResult({ course }: CourseSearchResultProps) {
  const messages = useMessages();

  return (
    <Link
      href={courseDetailRoute(course.id)}
      className={`${RESULT_GRID_CLASS} group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
    >
      <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
        <CourseImage course={course} sizes="(max-width: 640px) 112px, 224px" />
      </div>

      <div className="flex min-w-0 flex-col items-start gap-1.5 text-xs text-muted-foreground">
        <h2 className="max-w-full break-words text-base font-semibold leading-snug text-foreground group-hover:text-primary">
          {course.title}
        </h2>
        {course.headline && (
          <p className="hidden text-sm sm:block">{course.headline}</p>
        )}
        <p>{course.createdBy}</p>
        {course.ratingCount > 0 && (
          <StarRating
            rating={course.averageRating}
            count={course.ratingCount}
          />
        )}
        <p className="flex flex-wrap items-center gap-2">
          <CourseFacts course={course} />
          {course.level && (
            <Badge variant="secondary">
              {messages.course.levels[course.level]}
            </Badge>
          )}
        </p>
      </div>

      <div className="col-start-2 flex items-baseline gap-2 sm:col-start-auto sm:flex-col sm:items-end sm:gap-0.5">
        {course.free ? (
          <Badge>{messages.common.free}</Badge>
        ) : (
          <Price
            amount={course.discountedPrice}
            originalAmount={course.price}
            className="text-base font-bold"
          />
        )}
      </div>
    </Link>
  );
}
