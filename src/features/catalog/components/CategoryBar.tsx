"use client";

import { useState } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";
import { useParentCategoriesQuery } from "@/features/catalog/api/catalogApi";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

export function CategoryBar() {
  const { data: categories, isLoading } = useParentCategoriesQuery();
  const [activeParentId, setActiveParentId] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-3.5 sm:px-6 lg:px-8">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <Skeleton key={idx} className="h-4 w-24 shrink-0 rounded-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return null;
  }

  const activeParent = categories.find((cat) => cat.id === activeParentId);

  return (
    <div
      className="relative border-b bg-background"
      onMouseLeave={() => setActiveParentId(null)}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`${ROUTES.COURSES_SEARCH}?catName=${encodeURIComponent(category.name)}`}
            onMouseEnter={() => setActiveParentId(category.id)}
            className={cn(
              "shrink-0 px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-primary",
              activeParentId === category.id && "text-primary"
            )}
          >
            {category.name}
          </Link>
        ))}
      </div>

      {activeParent && activeParent.childrens.length > 0 && (
        <div className="border-t bg-muted/40">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
            {activeParent.childrens.map((child) => (
              <Link
                key={child.id}
                href={`${ROUTES.COURSES_SEARCH}?catName=${encodeURIComponent(child.name)}`}
                className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
