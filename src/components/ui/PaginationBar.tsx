"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

const MAX_PAGES_WITHOUT_GAPS = 7;

interface PaginationBarProps {
  pageNum: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (nextPage: number) => void;
}

/** The page numbers to show. Null stands for a gap. */
function getVisiblePages(
  pageNum: number,
  totalPages: number
): (number | null)[] {
  if (totalPages <= MAX_PAGES_WITHOUT_GAPS) {
    return Array.from({ length: totalPages }, (_, page) => page);
  }
  const last = totalPages - 1;
  // Near an end the window stays 4 pages wide, so the bar keeps its width.
  const from = Math.max(1, Math.min(pageNum - 1, last - 4));
  const to = Math.min(last - 1, Math.max(pageNum + 1, 4));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [
    0,
    ...(from > 1 ? [null] : []),
    ...middle,
    ...(to < last - 1 ? [null] : []),
    last,
  ];
}

export function PaginationBar({
  pageNum,
  totalPages,
  totalElements,
  onPageChange,
}: PaginationBarProps) {
  const { pagination } = useMessages();

  if (totalPages <= 1 && totalElements === 0) {
    return null;
  }

  const pageCount = Math.max(1, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm">
      <p className="text-muted-foreground">
        {pagination.summary(pageNum + 1, pageCount, totalElements)}
      </p>
      <nav
        aria-label={pagination.label}
        className="flex flex-wrap items-center gap-1"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pageNum <= 0}
          onClick={() => onPageChange(pageNum - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          {pagination.previous}
        </Button>
        {getVisiblePages(pageNum, pageCount).map((page, index) =>
          page === null ? (
            <span
              key={`gap-${index}`}
              aria-hidden
              className="inline-flex w-9 justify-center text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Button
              key={page}
              type="button"
              variant={page === pageNum ? "default" : "outline"}
              size="icon"
              className="h-9 w-9"
              aria-label={pagination.page(page + 1)}
              aria-current={page === pageNum ? "page" : undefined}
              onClick={() => page !== pageNum && onPageChange(page)}
            >
              {page + 1}
            </Button>
          )
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pageNum + 1 >= totalPages}
          onClick={() => onPageChange(pageNum + 1)}
        >
          {pagination.next}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </nav>
    </div>
  );
}
