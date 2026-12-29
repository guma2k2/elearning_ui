"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  CourseSearchResult,
  RESULT_GRID_CLASS,
} from "@/features/catalog/components/CourseSearchResult";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PageResponse } from "@/types/api";
import type { CourseListItem } from "@/types/course";

interface CourseSearchResultsProps {
  query: UseQueryResult<PageResponse<CourseListItem>>;
  hasFilters: boolean;
  onClear: () => void;
  onPageChange: (pageNum: number) => void;
}

export function CourseSearchResults({
  query,
  hasFilters,
  onClear,
  onPageChange,
}: CourseSearchResultsProps) {
  const { course, search } = useMessages();

  if (query.isPending) {
    return (
      <div
        aria-busy="true"
        aria-label={course.loadingCourses}
        className="divide-y lg:-mt-5"
      >
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={RESULT_GRID_CLASS}>
            <Skeleton className="aspect-video" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="col-start-2 h-6 w-20 sm:col-start-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (query.isLoadingError) {
    return (
      <LoadErrorAlert title={course.coursesFailed} onRetry={query.refetch} />
    );
  }

  const { content, pageNumber, totalPages, totalElements } = query.data;

  if (totalElements === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input px-4 py-14 text-center">
        <Search className="h-8 w-8 text-muted-foreground" />
        <h2 className="text-lg font-semibold">{search.emptyTitle}</h2>
        <p className="text-sm text-muted-foreground">{search.emptyText}</p>
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-2"
            onClick={onClear}
          >
            {search.clearFilters}
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y border-b lg:-mt-5">
        {content.map((item) => (
          <li key={item.id}>
            <CourseSearchResult course={item} />
          </li>
        ))}
      </ul>
      <PaginationBar
        pageNum={pageNumber}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={onPageChange}
      />
    </>
  );
}
