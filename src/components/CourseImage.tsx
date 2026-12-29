import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/utils/cn";

interface CourseImageProps {
  course: { title: string; image?: string };
  sizes: string;
  className?: string;
  priority?: boolean;
}

/** Fills its parent, which must be positioned. */
export function CourseImage({
  course,
  sizes,
  className,
  priority,
}: CourseImageProps) {
  if (!course.image) {
    return (
      <div
        role="img"
        aria-label={course.title}
        className="absolute inset-0 flex items-center justify-center bg-muted"
      >
        <BookOpen className="h-1/3 max-h-10 w-1/3 max-w-10 text-muted-foreground" />
      </div>
    );
  }

  return (
    <Image
      src={course.image}
      alt={course.title}
      fill
      sizes={sizes}
      className={cn("object-cover", className)}
      priority={priority}
    />
  );
}
