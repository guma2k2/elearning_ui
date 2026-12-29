"use client";

import type { ReactNode } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Skeleton } from "@/components/ui/Skeleton";
import type { SearchFilters } from "@/features/catalog/searchFilters";
import { useHasMounted } from "@/hooks/useHasMounted";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import {
  COURSE_LEVEL_VALUES,
  RATING_FILTER_VALUES,
  type CourseLevel,
} from "@/utils/constants";
import { formatRating } from "@/utils/format";

/** Stands for no filter. */
const ANY = "";

interface FilterGroupProps {
  title: string;
  children: ReactNode;
}

function FilterGroup({ title, children }: FilterGroupProps) {
  return (
    <section className="space-y-3 border-t pt-5 text-sm first:border-t-0 first:pt-0">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

interface SearchFilterPanelProps {
  filters: SearchFilters;
  onChange: (change: Partial<SearchFilters>) => void;
}

function SubcategoryFilter({ filters, onChange }: SearchFilterPanelProps) {
  const { search } = useMessages();
  const categoriesQuery = useParentCategoriesQuery();
  const hasMounted = useHasMounted();

  if (!hasMounted || categoriesQuery.isPending) {
    return (
      <FilterGroup title={search.subcategory}>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-32" />
      </FilterGroup>
    );
  }

  if (categoriesQuery.isLoadingError) {
    return (
      <FilterGroup title={search.subcategory}>
        <LoadErrorAlert
          title={search.subcategoriesFailed}
          onRetry={categoriesQuery.refetch}
        />
      </FilterGroup>
    );
  }

  const children =
    categoriesQuery.data.find(({ name }) => name === filters.catName)
      ?.childrens ?? [];

  if (children.length === 0) return null;

  return (
    <FilterGroup title={search.subcategory}>
      <RadioGroup
        name="categoryName"
        aria-label={search.subcategory}
        options={[
          { label: search.all, value: ANY },
          ...children.map(({ name }) => ({ label: name, value: name })),
        ]}
        value={filters.categoryName ?? ANY}
        onChange={(value) => onChange({ categoryName: value || undefined })}
      />
    </FilterGroup>
  );
}

export function SearchFilterPanel({
  filters,
  onChange,
}: SearchFilterPanelProps) {
  const language = useLanguage();
  const { common, course, search } = useMessages();

  const toggleLevel = (level: CourseLevel) =>
    onChange({
      levels: filters.levels.includes(level)
        ? filters.levels.filter((item) => item !== level)
        : [...filters.levels, level],
    });

  return (
    <div className="space-y-6">
      {filters.catName && (
        <SubcategoryFilter filters={filters} onChange={onChange} />
      )}

      <FilterGroup title={search.rating}>
        <RadioGroup
          name="ratingStar"
          aria-label={search.rating}
          options={[
            { label: search.anyRating, value: ANY },
            ...RATING_FILTER_VALUES.map((value) => ({
              label: search.ratingAndUp(formatRating(Number(value), language)),
              value,
            })),
          ]}
          value={filters.ratingStar ?? ANY}
          onChange={(value) =>
            onChange({
              ratingStar: RATING_FILTER_VALUES.find((item) => item === value),
            })
          }
        />
      </FilterGroup>

      <FilterGroup title={search.level}>
        <div
          role="group"
          aria-label={search.level}
          className="flex flex-col gap-3"
        >
          {COURSE_LEVEL_VALUES.map((level) => (
            <label key={level} className="flex cursor-pointer gap-2">
              <input
                type="checkbox"
                checked={filters.levels.includes(level)}
                onChange={() => toggleLevel(level)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              {course.levels[level]}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title={search.price}>
        <RadioGroup
          name="free"
          aria-label={search.price}
          options={[
            { label: search.anyPrice, value: ANY },
            { label: search.paid, value: "false" },
            { label: common.free, value: "true" },
          ]}
          value={filters.free === undefined ? ANY : String(filters.free)}
          onChange={(value) =>
            onChange({ free: value === ANY ? undefined : value === "true" })
          }
        />
      </FilterGroup>
    </div>
  );
}
