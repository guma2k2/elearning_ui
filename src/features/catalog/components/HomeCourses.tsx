"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import {
  useBestSellerCoursesQuery,
  useCoursesByCategoryQuery,
} from "@/features/catalog/api/catalogApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CourseListItem } from "@/types/course";
import { categorySearchRoute } from "@/utils/constants";

const SCROLL_STEP = 560;
const MAX_CATEGORY_COURSES = 4;

const RAIL_CLASS =
  "-mx-4 flex snap-x snap-proximity gap-4 overflow-x-auto px-4 pb-3 pt-1 [scrollbar-width:none]";
const RAIL_ITEM_CLASS = "w-[264px] shrink-0 snap-start scroll-ml-4";

interface CourseSectionProps {
  title: string;
  action: ReactNode;
  query: UseQueryResult<CourseListItem[]>;
  children: (courses: CourseListItem[]) => ReactNode;
}

function CourseSection({ title, action, query, children }: CourseSectionProps) {
  const { course, home } = useMessages();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {query.isPending ? (
        <CardGridSkeleton />
      ) : query.isLoadingError ? (
        <LoadErrorAlert title={course.coursesFailed} onRetry={query.refetch} />
      ) : query.data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-input p-8 text-center text-sm text-muted-foreground">
          {home.noCourses}
        </p>
      ) : (
        children(query.data)
      )}
    </section>
  );
}

export function BestSellers() {
  const { home } = useMessages();
  const railRef = useRef<HTMLUListElement>(null);
  const query = useBestSellerCoursesQuery();

  const scroll = (left: number) => railRef.current?.scrollBy({ left });

  return (
    <CourseSection
      title={home.bestSellers}
      query={query}
      action={
        <div className="hidden gap-2 sm:flex">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={home.previousBestSellers}
            onClick={() => scroll(-SCROLL_STEP)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={home.nextBestSellers}
            onClick={() => scroll(SCROLL_STEP)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      {(courses) => (
        <ul
          ref={railRef}
          className={`${RAIL_CLASS} motion-safe:scroll-smooth sm:-mx-6 sm:px-6 lg:-mx-1 lg:px-1`}
        >
          {courses.map((course) => (
            <li
              key={course.id}
              className={`${RAIL_ITEM_CLASS} sm:scroll-ml-6 lg:scroll-ml-1`}
            >
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      )}
    </CourseSection>
  );
}

interface CategoryCoursesProps {
  category: string;
}

export function CategoryCourses({ category }: CategoryCoursesProps) {
  const { common, home } = useMessages();
  const query = useCoursesByCategoryQuery(category);

  return (
    <CourseSection
      title={home.categoryCourses(category)}
      query={query}
      action={
        <Button variant="link" className="h-11 shrink-0 px-0" asChild>
          <Link href={categorySearchRoute(category)}>
            {common.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      {(courses) => (
        <ul
          className={`${RAIL_CLASS} sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(264px,1fr))] sm:overflow-visible sm:p-0`}
        >
          {courses.slice(0, MAX_CATEGORY_COURSES).map((course) => (
            <li key={course.id} className={`${RAIL_ITEM_CLASS} sm:w-auto`}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      )}
    </CourseSection>
  );
}
