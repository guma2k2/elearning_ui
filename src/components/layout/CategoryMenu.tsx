"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, LayoutGrid } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useHeaderPanel } from "@/hooks/useHeaderPanel";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";
import { categorySearchRoute } from "@/utils/constants";

const PANEL_ID = "category-menu";

/** The categories from 768px. MobileMenu shows them below that. */
export function CategoryMenu() {
  const { common, header } = useMessages();
  const { rootRef, isOpen, setIsOpen } = useHeaderPanel();
  const categoriesQuery = useParentCategoriesQuery();
  const [shownId, setShownId] = useState<number | null>(null);

  const categories = categoriesQuery.data;
  const shown =
    categories?.find((category) => category.id === shownId) ?? categories?.[0];

  return (
    <div ref={rootRef} className="flex shrink-0 p-[3px]">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 whitespace-nowrap rounded-[5px] bg-accent px-3.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-primary aria-expanded:text-primary-foreground"
      >
        <LayoutGrid className="h-[18px] w-[18px]" />
        {header.categories}
      </button>

      {isOpen && (
        <div
          id={PANEL_ID}
          className="absolute inset-x-0 top-full px-6 pt-2 lg:px-8"
        >
          <div className="mx-auto max-h-[calc(100dvh-5rem)] max-w-7xl overflow-y-auto rounded-xl border bg-popover text-popover-foreground shadow-lg">
            {categoriesQuery.isPending ? (
              <div className="space-y-3 p-5" aria-busy="true">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-8 w-56" />
              </div>
            ) : categoriesQuery.isLoadingError ? (
              <div className="p-3">
                <LoadErrorAlert
                  title={header.categoriesFailed}
                  onRetry={categoriesQuery.refetch}
                />
              </div>
            ) : !shown ? (
              <p className="p-5 text-sm text-muted-foreground">
                {header.noCategories}
              </p>
            ) : (
              <div className="grid grid-cols-[280px_minmax(0,1fr)]">
                <div className="flex flex-col gap-1 bg-muted p-3">
                  {categories?.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={category === shown}
                      onMouseEnter={() => setShownId(category.id)}
                      onClick={() => setShownId(category.id)}
                      className={cn(
                        "flex min-h-11 items-center justify-between gap-2 rounded-lg border border-transparent pl-4 pr-3 text-left font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        category === shown &&
                          "border-primary bg-background text-primary"
                      )}
                    >
                      <span className="min-w-0 break-words">
                        {category.name}
                      </span>
                      <ChevronRight className="h-[18px] w-[18px] shrink-0" />
                    </button>
                  ))}
                </div>

                <div className="px-8 pb-7 pt-5">
                  <div className="mb-3 flex items-center justify-between gap-4 border-b pb-3">
                    <h2 className="min-w-0 break-words text-lg font-bold">
                      {shown.name}
                    </h2>
                    <Link
                      href={categorySearchRoute(shown.name)}
                      onClick={() => setIsOpen(false)}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-accent pl-3.5 pr-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {common.viewAll}
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <ul className="-mx-3 grid grid-cols-2 gap-x-6 gap-y-1">
                    {shown.childrens.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={categorySearchRoute(shown.name, child.name)}
                          onClick={() => setIsOpen(false)}
                          className="flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
