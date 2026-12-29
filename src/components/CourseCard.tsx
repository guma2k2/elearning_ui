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

interface CourseCardProps {
  course: CourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  const messages = useMessages();

  return (
    <Link
      href={courseDetailRoute(course.id)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-video w-full bg-muted">
        <CourseImage course={course} sizes="(max-width: 640px) 264px, 400px" />
        {course.level && (
          <Badge variant="secondary" className="absolute left-2 top-2">
            {messages.course.levels[course.level]}
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold group-hover:text-primary">
          {course.title}
        </h3>
        <p className="text-xs text-muted-foreground">{course.createdBy}</p>
        {course.ratingCount > 0 && (
          <StarRating
            rating={course.averageRating}
            count={course.ratingCount}
          />
        )}
        <p className="text-xs text-muted-foreground">
          <CourseFacts course={course} />
        </p>
        <div className="mt-auto flex min-h-7 items-center gap-2 pt-1">
          {course.free ? (
            <Badge>{messages.common.free}</Badge>
          ) : (
            <Price
              amount={course.discountedPrice}
              originalAmount={course.price}
              className="text-sm font-bold"
            />
          )}
        </div>
      </div>
    </Link>
  );
}
