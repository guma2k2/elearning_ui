"use client";

import { startTransition, useOptimistic, useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCourseSearchQuery } from "@/features/catalog/api/catalogApi";
import { CourseSearchResults } from "@/features/catalog/components/CourseSearchResults";
import {
  SearchFilterChips,
  useFilterChips,
} from "@/features/catalog/components/SearchFilterChips";
import { SearchFilterPanel } from "@/features/catalog/components/SearchFilterPanel";
import {
  searchApiQuery,
  searchRoute,
  type SearchFilters,
} from "@/features/catalog/searchFilters";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

const FILTERS_ID = "search-filters";

interface CourseSearchViewProps {
  filters: SearchFilters;
}

export function CourseSearchView({
  filters: addressFilters,
}: CourseSearchViewProps) {
  const router = useRouter();
  const { course, search } = useMessages();
  // A second click must not lose the first one while the address still changes.
  const [filters, setFilters] = useOptimistic(addressFilters);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const coursesQuery = useCourseSearchQuery(searchApiQuery(filters));
  const chips = useFilterChips(filters);

  const { keyword, catName } = filters;
  const courseCount =
    coursesQuery.data && course.courses(coursesQuery.data.totalElements);

  const openSearch = (next: SearchFilters, scroll: boolean) =>
    startTransition(() => {
      setFilters(next);
      router.push(searchRoute(next), { scroll });
    });

  // The page stays where it is, so that several filters can be chosen in a row.
  const changeFilters = (change: Partial<SearchFilters>) =>
    openSearch({ ...filters, ...change, pageNum: 0 }, false);

  const clearFilters = () =>
    openSearch({ keyword, catName, levels: [], pageNum: 0 }, false);

  return (
    <div className="mx-auto flex min-h-80 max-w-7xl flex-col gap-6 px-4 pb-[72px] pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex h-11 rounded-lg border border-input md:hidden">
        <HeaderSearch key={keyword} defaultKeyword={keyword} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-balance break-words text-2xl font-bold tracking-tight sm:text-3xl">
            {keyword
              ? search.resultsFor(keyword)
              : (catName ?? search.allCourses)}
          </h1>
          <div role="status" className="text-sm text-muted-foreground">
            {coursesQuery.isPending ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              courseCount
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-11 shrink-0 lg:hidden"
          aria-expanded={isPanelOpen}
          aria-controls={FILTERS_ID}
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" />
          {search.filters}
          {chips.length > 0 && (
            <Badge className="h-5 min-w-5 justify-center rounded-full px-1">
              {chips.length}
            </Badge>
          )}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
        <aside
          id={FILTERS_ID}
          aria-label={search.filters}
          className={cn(
            "space-y-6 rounded-xl border px-4 py-5 lg:block lg:border-0 lg:p-0",
            !isPanelOpen && "hidden"
          )}
        >
          <SearchFilterPanel filters={filters} onChange={changeFilters} />
          <Button
            type="button"
            size="lg"
            className="w-full lg:hidden"
            onClick={() => setIsPanelOpen(false)}
          >
            {courseCount ? search.show(courseCount) : search.showCourses}
          </Button>
        </aside>

        <section aria-label={search.results} className="min-w-0">
          {chips.length > 0 && (
            <SearchFilterChips
              chips={chips}
              onChange={changeFilters}
              onClear={clearFilters}
            />
          )}
          <CourseSearchResults
            query={coursesQuery}
            hasFilters={chips.length > 0}
            onClear={clearFilters}
            onPageChange={(pageNum) =>
              openSearch({ ...filters, pageNum }, true)
            }
          />
        </section>
      </div>
    </div>
  );
}
