import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import type { CourseListItem } from "@/types/course";
import { courseDetailRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

interface CourseCardProps {
  course: CourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  const imageSrc = course.image || "/images/banner-udemy.jpg";
  const hasDiscount =
    !course.free &&
    course.discountedPrice > 0 &&
    course.discountedPrice < course.price;

  return (
    <Link
      href={courseDetailRoute(course.id)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Image
          src={imageSrc}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {course.level && (
          <Badge
            variant="secondary"
            className="absolute left-2 top-2 bg-background/90 backdrop-blur-sm"
          >
            {course.level}
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">
          {course.title}
        </h3>
        <p className="truncate text-xs text-muted-foreground">
          {course.createdBy}
        </p>
        <StarRating
          rating={course.averageRating}
          count={course.ratingCount}
          size="sm"
        />
        <div className="mt-auto flex items-center gap-2 pt-1">
          {course.free ? (
            <Badge variant="default">Free</Badge>
          ) : hasDiscount ? (
            <>
              <span className="text-sm font-bold">
                {formatCurrency(course.discountedPrice)}
              </span>
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(course.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold">
              {formatCurrency(course.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
