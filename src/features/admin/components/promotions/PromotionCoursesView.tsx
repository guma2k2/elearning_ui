"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleHelp, Search, SearchX } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  usePromotionCoursesQuery,
  usePromotionQuery,
} from "@/features/admin/api/promotionsApi";
import { PromotionCourseItem } from "@/features/admin/components/promotions/PromotionCourseItem";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CourseAssignPromotion, Promotion } from "@/types/admin";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { ADMIN_ROUTES } from "@/utils/constants";

interface LoadedPromotionProps {
  promotion: Promotion;
  courses: readonly CourseAssignPromotion[];
}

function LoadedPromotion({ promotion, courses }: LoadedPromotionProps) {
  const { admin } = useMessages();
  const { formatDateTime } = useDateFormat();
  const [keyword, setKeyword] = useState("");
  const texts = admin.promotions;
  const word = keyword.trim().toLowerCase();
  const foundCourses = courses.filter(({ title }) =>
    title.toLowerCase().includes(word)
  );

  return (
    <div className="flex max-w-[760px] flex-col gap-6 pb-8 text-sm">
      <Link
        href={ADMIN_ROUTES.PROMOTIONS}
        className="inline-flex items-center gap-1.5 self-start rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {admin.menu.promotions}
      </Link>
      <div>
        <h1 className="break-words text-3xl font-bold tracking-tight">
          {promotion.name}
        </h1>
        <p className="pt-1 tabular-nums text-muted-foreground">
          {texts.summary(
            promotion.discountPercent,
            formatDateTime(promotion.startTime),
            formatDateTime(promotion.endTime)
          )}
        </p>
      </div>
      <div className="relative max-w-[400px]">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2"
          aria-hidden
        />
        <Input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          className="h-11 border-0 bg-muted pl-10"
        />
      </div>
      <p role="status" className="text-muted-foreground">
        {texts.courseCount(courses.filter(({ assigned }) => assigned).length)}
      </p>
      {foundCourses.length > 0 ? (
        <ul className="divide-y">
          {foundCourses.map((course) => (
            <PromotionCourseItem
              key={course.id}
              promotionId={promotion.id}
              course={course}
            />
          ))}
        </ul>
      ) : (
        <EmptyPanel
          icon={SearchX}
          title={word ? texts.courseNotFound : texts.noCourses}
          text={word ? texts.courseNotFoundText : undefined}
        />
      )}
      <p className="flex gap-2.5 rounded-lg bg-muted p-3">
        <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {texts.overlapHint}
      </p>
    </div>
  );
}

/** Where an admin chooses the courses of a promotion. */
export function PromotionCoursesView({ promotionId }: { promotionId: number }) {
  const texts = useMessages().admin.promotions;
  const promotionQuery = usePromotionQuery(promotionId);
  const coursesQuery = usePromotionCoursesQuery(promotionId);

  if (
    promotionQuery.data === null ||
    getApiErrorCode(coursesQuery.error) === API_ERROR_CODES.PROMOTION_NOT_FOUND
  ) {
    return (
      <EmptyPanel icon={SearchX} title={texts.notFound}>
        <Button asChild>
          <Link href={ADMIN_ROUTES.PROMOTIONS}>{texts.backToList}</Link>
        </Button>
      </EmptyPanel>
    );
  }
  if (promotionQuery.isPending || coursesQuery.isPending) {
    return <ListCardsSkeleton count={4} />;
  }
  if (!promotionQuery.data || !coursesQuery.data) {
    return (
      <LoadErrorAlert
        title={texts.loadOneFailed}
        onRetry={() =>
          [promotionQuery, coursesQuery]
            .filter(({ isError }) => isError)
            .forEach(({ refetch }) => void refetch())
        }
      />
    );
  }
  return (
    <LoadedPromotion
      promotion={promotionQuery.data}
      courses={coursesQuery.data}
    />
  );
}
