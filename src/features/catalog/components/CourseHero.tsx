"use client";

import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { CategoryWithChildren } from "@/types/category";
import type { Course } from "@/types/course";
import { categorySearchRoute } from "@/utils/constants";
import { formatRating } from "@/utils/format";

const LINK_CLASS =
  "rounded-sm underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-foreground";

interface Crumb {
  name: string;
  href: string;
}

/** The API's own breadcrumb is not used: it cannot be split when a name has a hyphen. */
function getCrumbs(
  categories: CategoryWithChildren[],
  categoryId: number
): Crumb[] {
  for (const parent of categories) {
    const parentCrumb = {
      name: parent.name,
      href: categorySearchRoute(parent.name),
    };
    if (parent.id === categoryId) return [parentCrumb];

    const child = parent.childrens.find(({ id }) => id === categoryId);
    if (child) {
      return [
        parentCrumb,
        {
          name: child.name,
          href: categorySearchRoute(parent.name, child.name),
        },
      ];
    }
  }
  return [];
}

interface CourseHeroProps {
  course: Course;
}

export function CourseHero({ course }: CourseHeroProps) {
  const language = useLanguage();
  const messages = useMessages();
  const { coursePage } = messages;
  const { formatDate } = useDateFormat();
  const categoriesQuery = useParentCategoriesQuery();
  const crumbs = getCrumbs(categoriesQuery.data ?? [], course.categoryId);

  return (
    <section className="bg-inverse text-sm text-inverse-foreground">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:min-h-[300px] lg:px-8 lg:pb-12 lg:pt-10">
        <div className="flex flex-col items-start gap-4 lg:pr-[424px]">
          {categoriesQuery.isPending && (
            <Skeleton className="h-5 w-40 bg-inverse-raised" />
          )}
          {crumbs.length > 0 && (
            <nav aria-label={coursePage.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-1.5 text-inverse-muted">
                {crumbs.map(({ name, href }, index) => (
                  <li key={href} className="flex items-center gap-1.5">
                    {index > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                    <Link href={href} className={LINK_CLASS}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className="max-w-full text-balance break-words text-3xl font-bold tracking-tight sm:text-4xl sm:leading-[42px]">
            {course.title}
          </h1>

          {course.headline && (
            <p className="max-w-[640px] text-lg text-inverse-muted">
              {course.headline}
            </p>
          )}

          {(course.ratingCount > 0 || course.level) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {course.ratingCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <strong className="font-semibold">
                    {formatRating(course.averageRating, language)}
                  </strong>
                  <Star className="h-4 w-4 fill-rating text-rating" />
                  <a href="#reviews" className={LINK_CLASS}>
                    {coursePage.reviewCount(course.ratingCount)}
                  </a>
                </span>
              )}
              {course.level && (
                <Badge
                  variant="secondary"
                  className="bg-inverse-raised text-inverse-foreground"
                >
                  {messages.course.levels[course.level]}
                </Badge>
              )}
            </div>
          )}

          <p className="text-inverse-muted">
            {coursePage.by}{" "}
            {course.user ? (
              <a
                href="#instructor"
                className={`${LINK_CLASS} font-medium text-inverse-foreground`}
              >
                {course.createdBy}
              </a>
            ) : (
              course.createdBy
            )}
            , {coursePage.updated(formatDate(course.updatedAt))}
          </p>
        </div>
      </div>
    </section>
  );
}
