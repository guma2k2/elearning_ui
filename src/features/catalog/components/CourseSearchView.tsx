"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import {
  useCategoryByNameQuery,
  useCourseSearchQuery,
} from "@/features/catalog/api/catalogApi";
import {
  COURSE_LEVELS,
  PRICE_FILTER_OPTIONS,
  RATING_FILTER_OPTIONS,
  ROUTES,
  courseDetailRoute,
} from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

export interface SearchFilterState {
  keyword?: string;
  catName?: string;
  categoryName?: string;
  topicId?: string;
  ratingStar?: string;
  level: string[];
  free: string[];
}

interface CourseSearchViewProps {
  filters: SearchFilterState;
}

function buildSearchQueryString(filters: SearchFilterState): string {
  const params = new URLSearchParams();
  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.categoryName) {
    params.set("categoryName", filters.categoryName);
  } else if (filters.catName) {
    params.set("categoryName", filters.catName);
  }
  if (filters.topicId) params.set("topicId", filters.topicId);
  if (filters.ratingStar) params.set("ratingStar", filters.ratingStar);
  for (const level of filters.level) {
    params.append("level", level);
  }
  for (const freeValue of filters.free) {
    params.append("free", freeValue);
  }
  return params.toString();
}

function buildBrowserQueryString(filters: SearchFilterState): string {
  const params = new URLSearchParams();
  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.catName) params.set("catName", filters.catName);
  if (filters.categoryName) params.set("categoryName", filters.categoryName);
  if (filters.topicId) params.set("topicId", filters.topicId);
  if (filters.ratingStar) params.set("ratingStar", filters.ratingStar);
  for (const level of filters.level) {
    params.append("level", level);
  }
  for (const freeValue of filters.free) {
    params.append("free", freeValue);
  }
  return params.toString();
}

export function CourseSearchView({ filters }: CourseSearchViewProps) {
  const router = useRouter();
  const apiQueryString = buildSearchQueryString(filters);
  const coursesQuery = useCourseSearchQuery(apiQueryString);
  const categoryQuery = useCategoryByNameQuery(filters.catName);

  const navigateWithFilters = (next: SearchFilterState) => {
    const qs = buildBrowserQueryString(next);
    router.push(qs ? `${ROUTES.COURSES_SEARCH}?${qs}` : ROUTES.COURSES_SEARCH);
  };

  const toggleMultiValue = (
    key: "level" | "free",
    value: string
  ) => {
    const current = filters[key];
    const nextValues = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    navigateWithFilters({ ...filters, [key]: nextValues });
  };

  const courses = coursesQuery.data ?? [];
  const childCategories = categoryQuery.data?.childrens ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {filters.keyword
              ? `Results for "${filters.keyword}"`
              : filters.categoryName || filters.catName || "All Courses"}
          </h1>
          {coursesQuery.isLoading ? (
            <Skeleton className="mt-1 h-4 w-32" />
          ) : (
            <p className="text-sm text-muted-foreground">
              {courses.length} course{courses.length === 1 ? "" : "s"} found
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            navigateWithFilters({
              level: [],
              free: [],
            })
          }
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset filters
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <aside className="space-y-6 lg:col-span-1">
          {categoryQuery.isLoading && filters.catName && (
            <div className="space-y-2.5 border-b pb-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-28" />
            </div>
          )}

          {childCategories.length > 0 && (
            <div className="space-y-2.5 border-b pb-5">
              <h2 className="text-sm font-semibold">Subcategories</h2>
              <div className="space-y-1.5">
                {childCategories.map((cat) => {
                  const checked = filters.categoryName === cat.name;
                  return (
                    <label
                      key={cat.id}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="radio"
                        name="categoryName"
                        checked={checked}
                        onChange={() =>
                          navigateWithFilters({
                            ...filters,
                            categoryName: cat.name,
                          })
                        }
                        className="accent-primary"
                      />
                      <span>{cat.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5 border-b pb-5">
            <h2 className="text-sm font-semibold">Ratings</h2>
            <div className="space-y-1.5">
              {RATING_FILTER_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name="ratingStar"
                    checked={filters.ratingStar === option.value}
                    onChange={() =>
                      navigateWithFilters({
                        ...filters,
                        ratingStar: option.value,
                      })
                    }
                    className="accent-primary"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border-b pb-5">
            <h2 className="text-sm font-semibold">Level</h2>
            <div className="space-y-1.5">
              {COURSE_LEVELS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={filters.level.includes(option.value)}
                    onChange={() => toggleMultiValue("level", option.value)}
                    className="accent-primary"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold">Price</h2>
            <div className="space-y-1.5">
              {PRICE_FILTER_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={filters.free.includes(option.value)}
                    onChange={() => toggleMultiValue("free", option.value)}
                    className="accent-primary"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        <section className="space-y-4 lg:col-span-3">
          {coursesQuery.isLoading ? (
            <div className="divide-y rounded-xl border bg-card" aria-busy="true">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="flex flex-col gap-4 p-4 sm:flex-row">
                  <Skeleton className="aspect-video w-full shrink-0 rounded-lg sm:w-56" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-4 w-44" />
                  </div>
                  <Skeleton className="h-6 w-20 shrink-0" />
                </div>
              ))}
            </div>
          ) : coursesQuery.isError ? (
            <div className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
              Unable to load search results right now. Make sure the backend API
              is running.
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
              <Search className="h-8 w-8 text-muted-foreground" />
              <p className="font-medium">No matching courses found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search keywords or clearing filters.
              </p>
            </div>
          ) : (
            <div className="divide-y rounded-xl border bg-card">
              {courses.map((course) => {
                const imageSrc = course.image || "/images/banner-udemy.jpg";
                const hasDiscount =
                  !course.free &&
                  course.discountedPrice > 0 &&
                  course.discountedPrice < course.price;
                return (
                  <Link
                    key={course.id}
                    href={courseDetailRoute(course.id)}
                    className="group flex flex-col gap-4 p-4 transition-colors hover:bg-muted/40 sm:flex-row"
                  >
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-56">
                      <Image
                        src={imageSrc}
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
                      <p className="text-xs text-muted-foreground">
                        {course.createdBy}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <StarRating
                          rating={course.averageRating}
                          count={course.ratingCount}
                        />
                        <span className="text-xs text-muted-foreground">
                          {course.totalLectures} lectures &bull;{" "}
                          {course.totalDurationCourse}
                        </span>
                        {course.level && (
                          <Badge variant="secondary">{course.level}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
                      {course.free ? (
                        <Badge>Free</Badge>
                      ) : hasDiscount ? (
                        <>
                          <span className="text-base font-bold">
                            {formatCurrency(course.discountedPrice)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatCurrency(course.price)}
                          </span>
                        </>
                      ) : (
                        <span className="text-base font-bold">
                          {formatCurrency(course.price)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
