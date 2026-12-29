"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { SearchFilters } from "@/features/catalog/searchFilters";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import { formatRating } from "@/utils/format";

export interface FilterChip {
  name: string;
  /** What removes the filter. */
  change: Partial<SearchFilters>;
}

export function useFilterChips({
  categoryName,
  ratingStar,
  levels,
  free,
}: SearchFilters): FilterChip[] {
  const language = useLanguage();
  const { common, course, search } = useMessages();
  const chips: FilterChip[] = [];

  if (categoryName) {
    chips.push({ name: categoryName, change: { categoryName: undefined } });
  }
  if (ratingStar) {
    chips.push({
      name: search.ratingAndUp(formatRating(Number(ratingStar), language)),
      change: { ratingStar: undefined },
    });
  }
  for (const level of levels) {
    chips.push({
      name: course.levels[level],
      change: { levels: levels.filter((item) => item !== level) },
    });
  }
  if (free !== undefined) {
    chips.push({
      name: free ? common.free : search.paid,
      change: { free: undefined },
    });
  }
  return chips;
}

interface SearchFilterChipsProps {
  chips: FilterChip[];
  onChange: (change: Partial<SearchFilters>) => void;
  onClear: () => void;
}

export function SearchFilterChips({
  chips,
  onChange,
  onClear,
}: SearchFilterChipsProps) {
  const { search } = useMessages();

  return (
    <div className="flex flex-wrap gap-2 pb-4">
      {chips.map(({ name, change }) => (
        <Button
          key={name}
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full pl-3.5 pr-2.5 hover:border-primary hover:text-primary"
          aria-label={search.removeFilter(name)}
          onClick={() => onChange(change)}
        >
          {name}
          <X className="h-3.5 w-3.5" />
        </Button>
      ))}
      <Button
        type="button"
        variant="link"
        size="sm"
        className="px-1"
        onClick={onClear}
      >
        {search.clearAll}
      </Button>
    </div>
  );
}
