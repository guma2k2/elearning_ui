"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Skeleton } from "@/components/ui/Skeleton";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useCategoryByNameQuery,
  useCourseSearchQuery,
} from "@/features/catalog/api/catalogApi";
import { CourseSearchResult } from "@/features/catalog/components/CourseSearchResult";
import {
  PRICE_FILTER_OPTIONS,
  RATING_FILTER_OPTIONS,
  ROUTES,
} from "@/utils/constants";

export interface SearchFilterState {
  keyword?: string;
  catName?: string;
  categoryName?: string;
  ratingStar?: string;
  free: string[];
  pageNum: number;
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
  if (filters.ratingStar) params.set("ratingStar", filters.ratingStar);
  for (const freeValue of filters.free) {
    params.append("free", freeValue);
  }
  params.set("pageNum", String(filters.pageNum));
  return params.toString();
}

function buildBrowserQueryString(filters: SearchFilterState): string {
  const params = new URLSearchParams();
  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.catName) params.set("catName", filters.catName);
  if (filters.categoryName) params.set("categoryName", filters.categoryName);
  if (filters.ratingStar) params.set("ratingStar", filters.ratingStar);
  for (const freeValue of filters.free) {
    params.append("free", freeValue);
  }
  if (filters.pageNum > 0) params.set("pageNum", String(filters.pageNum));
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

  const toggleFree = (value: string) => {
    const free = filters.free.includes(value)
      ? filters.free.filter((item) => item !== value)
      : [...filters.free, value];
    navigateWithFilters({ ...filters, free, pageNum: 0 });
  };

  const pageData = coursesQuery.data;
  const childCategories = categoryQuery.data?.childrens ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {filters.keyword
              ? `Results for "${filters.keyword}"`
              : filters.categoryName || filters.catName || "All courses"}
          </h1>
          {coursesQuery.isPending && <Skeleton className="mt-1 h-4 w-32" />}
          {pageData && (
            <p className="text-sm text-muted-foreground">
              {pageData.totalElements} course
              {pageData.totalElements === 1 ? "" : "s"} found
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            navigateWithFilters({
              free: [],
              pageNum: 0,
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
              <h2 id="subcategories" className="text-sm font-semibold">
                Subcategories
              </h2>
              <RadioGroup
                name="categoryName"
                aria-labelledby="subcategories"
                className="gap-1.5"
                options={childCategories.map(({ name }) => ({
                  label: name,
                  value: name,
                }))}
                value={filters.categoryName ?? ""}
                onChange={(categoryName) =>
                  navigateWithFilters({ ...filters, categoryName, pageNum: 0 })
                }
              />
            </div>
          )}

          <div className="space-y-2.5 border-b pb-5">
            <h2 id="ratings" className="text-sm font-semibold">
              Ratings
            </h2>
            <RadioGroup
              name="ratingStar"
              aria-labelledby="ratings"
              className="gap-1.5"
              options={RATING_FILTER_OPTIONS}
              value={filters.ratingStar ?? ""}
              onChange={(ratingStar) =>
                navigateWithFilters({ ...filters, ratingStar, pageNum: 0 })
              }
            />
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
                    onChange={() => toggleFree(option.value)}
                    className="accent-primary"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        <section className="space-y-4 lg:col-span-3">
          {coursesQuery.isPending ? (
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
          ) : coursesQuery.isLoadingError ? (
            <LoadErrorAlert
              title="Unable to load the courses."
              onRetry={coursesQuery.refetch}
            />
          ) : coursesQuery.data.content.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
              <Search className="h-8 w-8 text-muted-foreground" />
              <p className="font-medium">No matching courses found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search keywords or clearing filters.
              </p>
            </div>
          ) : (
            <div className="divide-y rounded-xl border bg-card">
              {coursesQuery.data.content.map((course) => (
                <CourseSearchResult key={course.id} course={course} />
              ))}
            </div>
          )}

          {pageData && (
            <PaginationBar
              pageNum={pageData.pageNumber}
              totalPages={pageData.totalPages}
              totalElements={pageData.totalElements}
              onPageChange={(pageNum) =>
                navigateWithFilters({ ...filters, pageNum })
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
