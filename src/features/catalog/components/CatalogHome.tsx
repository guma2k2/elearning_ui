"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import {
  useBestSellerCoursesQuery,
  useCoursesByCategoryQuery,
  useMyLearningPreviewQuery,
  useParentCategoriesQuery,
} from "@/features/catalog/api/catalogApi";
import { CategoryBar } from "@/features/catalog/components/CategoryBar";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import type { CourseListItem } from "@/types/course";
import { ROUTES } from "@/utils/constants";

interface CourseCarouselSectionProps {
  title: string;
  courses?: CourseListItem[];
  isLoading: boolean;
  isError: boolean;
}

function CourseCarouselSection({
  title,
  courses,
  isLoading,
  isError,
}: CourseCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -360 : 360,
      behavior: "smooth",
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <div className="hidden items-center gap-1.5 sm:flex">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => handleScroll("left")}
            aria-label={`Scroll ${title} left`}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => handleScroll("right")}
            aria-label={`Scroll ${title} right`}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={4} />
      ) : isError ? (
        <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
          Unable to load courses right now. Make sure the backend API is running.
        </div>
      ) : !courses || courses.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
          No courses found in this section yet.
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {courses.map((course) => (
            <div
              key={course.id}
              className="w-[260px] shrink-0 snap-start sm:w-[280px]"
            >
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function CatalogHome() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isStudent = useIsStudent();
  const myLearningQuery = useMyLearningPreviewQuery(isStudent);
  const { data: categories } = useParentCategoriesQuery();
  const featuredCategory = categories?.[0]?.name;
  const featuredQuery = useCoursesByCategoryQuery(featuredCategory);
  const bestSellersQuery = useBestSellerCoursesQuery();

  const enrolledPreview = myLearningQuery.data?.slice(0, 5) ?? [];

  return (
    <div>
      <CategoryBar />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid items-center gap-8 overflow-hidden rounded-2xl border bg-card p-6 shadow-sm md:grid-cols-2 md:p-10">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
              <TrendingUp className="h-3.5 w-3.5" />
              Learn in-demand skills
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Build skills for your future with E-Learning
            </h1>
            <p className="text-base text-muted-foreground">
              Explore practical courses taught by experienced instructors across
              web development, data, design, and more.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href={ROUTES.COURSES_SEARCH}>
                  Explore courses
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              {!isAuthenticated && (
                <Button variant="outline" size="lg" asChild>
                  <Link href={ROUTES.REGISTER}>Get started free</Link>
                </Button>
              )}
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border">
            <Image
              src="/images/banner-udemy.jpg"
              alt="E-Learning banner"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
        </section>

        {isStudent && enrolledPreview.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">My learning</h2>
              <Button variant="link" className="px-0" asChild>
                <Link href={ROUTES.MY_LEARNING}>View all</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {enrolledPreview.map((item) => (
                <CourseCard key={item.id} course={item.course} />
              ))}
            </div>
          </section>
        )}

        {featuredCategory && (
          <CourseCarouselSection
            title={`${featuredCategory} courses`}
            courses={featuredQuery.data}
            isLoading={featuredQuery.isLoading}
            isError={featuredQuery.isError}
          />
        )}

        <CourseCarouselSection
          title="Best seller courses"
          courses={bestSellersQuery.data}
          isLoading={bestSellersQuery.isLoading}
          isError={bestSellersQuery.isError}
        />
      </div>
    </div>
  );
}
