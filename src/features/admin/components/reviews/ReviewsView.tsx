"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchX } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { FilterChips } from "@/components/FilterChips";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { SearchForm } from "@/components/SearchForm";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useReviewsQuery,
  useWaitingReviewCountQuery,
} from "@/features/admin/api/reviewsApi";
import { RefuseReviewDialog } from "@/features/admin/components/reviews/RefuseReviewDialog";
import { ReviewItem } from "@/features/admin/components/reviews/ReviewItem";
import {
  REVIEW_VIEWS,
  reviewsRoute,
  type ReviewFilters,
} from "@/features/admin/reviewFilters";
import { useLastPage } from "@/hooks/useLastPage";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminReview } from "@/types/review";

export function ReviewsView({ filters }: { filters: ReviewFilters }) {
  const router = useRouter();
  const { admin, coursePage } = useMessages();
  const { view, keyword } = filters;
  const [refusedReview, setRefusedReview] = useState<AdminReview | null>(null);
  const reviewsQuery = useReviewsQuery(filters);
  const waitingCount = useWaitingReviewCountQuery().data?.totalElements;

  const show = (changes: Partial<ReviewFilters>) =>
    router.push(reviewsRoute({ ...filters, pageNum: 0, ...changes }));

  const isMoving = useLastPage(reviewsQuery.data, (lastPage) =>
    reviewsRoute({ ...filters, pageNum: lastPage })
  );

  const renderReviews = () => {
    if (reviewsQuery.isPending || isMoving) {
      return <ListCardsSkeleton count={3} showRating />;
    }
    if (reviewsQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={coursePage.reviewsFailed}
          onRetry={reviewsQuery.refetch}
        />
      );
    }

    const { content, pageNumber, totalElements, totalPages } =
      reviewsQuery.data;
    if (content.length === 0) {
      return (
        <EmptyPanel
          icon={SearchX}
          title={
            keyword ? admin.reviews.notFound : admin.reviews.emptyTitles[view]
          }
          text={
            keyword
              ? admin.reviews.notFoundText
              : view === "waiting"
                ? admin.reviews.nothingWaitingText
                : undefined
          }
        />
      );
    }

    return (
      <>
        <ul className="divide-y">
          {content.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              filters={filters}
              onRefuse={() => setRefusedReview(review)}
            />
          ))}
        </ul>
        {totalPages > 1 && (
          <PaginationBar
            pageNum={pageNumber}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(nextPage) => show({ pageNum: nextPage })}
          />
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">
        {admin.menu.reviews}
      </h1>
      <FilterChips
        label={admin.show}
        options={REVIEW_VIEWS.map((value) => ({
          value,
          label: admin.reviews.views[value],
          count: value === "waiting" ? waitingCount : undefined,
        }))}
        value={view}
        onChange={(nextView) => show({ view: nextView })}
      />
      <div className="flex">
        <SearchForm
          label={admin.reviews.search}
          keyword={keyword}
          onSearch={(nextKeyword) => show({ keyword: nextKeyword })}
        />
      </div>
      {renderReviews()}

      {refusedReview && (
        <RefuseReviewDialog
          review={refusedReview}
          onClose={() => setRefusedReview(null)}
        />
      )}
    </div>
  );
}
