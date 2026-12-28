import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/Price";
import { Badge } from "@/components/ui/Badge";
import type { CourseListItem } from "@/types/course";
import { courseDetailRoute } from "@/utils/constants";
import { formatTotalDuration } from "@/utils/format";

interface CourseSearchResultProps {
  course: CourseListItem;
}

export function CourseSearchResult({ course }: CourseSearchResultProps) {
  return (
    <Link
      href={courseDetailRoute(course.id)}
      className="group flex flex-col gap-4 p-4 transition-colors hover:bg-muted/40 sm:flex-row"
    >
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-56">
        <Image
          src={course.image || "/images/banner-udemy.jpg"}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, 224px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <h3 className="text-base font-semibold group-hover:text-primary">
          {course.title}
        </h3>
        {course.headline && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {course.headline}
          </p>
        )}
        <p className="text-xs text-muted-foreground">{course.createdBy}</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {course.totalLectures} lectures &bull;{" "}
            {formatTotalDuration(course.totalDurationCourse)}
          </span>
          {course.level && <Badge variant="secondary">{course.level}</Badge>}
        </div>
      </div>

      <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
        {course.free ? (
          <Badge>Free</Badge>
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
