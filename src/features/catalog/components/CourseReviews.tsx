"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { useCourseReviewsInfiniteQuery } from "@/features/catalog/api/catalogApi";
import {
  RATING_BREAKDOWN_ROWS,
  getAverageRating,
} from "@/features/catalog/rating";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

interface CourseReviewsProps {
  courseId: number;
}

export function CourseReviews({ courseId }: CourseReviewsProps) {
  const [selectedRating, setSelectedRating] = useState<number | undefined>();
  const reviewsQuery = useCourseReviewsInfiniteQuery(courseId, selectedRating);
  const allRatingsQuery = useCourseReviewsInfiniteQuery(courseId);

  const ratingSummary = allRatingsQuery.data?.pages[0];
  const averageRating = ratingSummary ? getAverageRating(ratingSummary) : 0;
  // The star filter also returns reviews that are not published.
  const publishedReviews = (reviewsQuery.data?.pages ?? [])
    .flatMap((page) => page.content)
    .filter((review) => review.status === "PUBLISHED");

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Student reviews</h2>
        {selectedRating !== undefined && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedRating(undefined)}
          >
            <X className="h-4 w-4" />
            Clear {selectedRating}-star filter
          </Button>
        )}
      </div>

      {ratingSummary && (
        <div className="grid gap-6 rounded-xl border bg-card p-5 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center gap-1 text-center">
            <span className="text-4xl font-bold text-rating-text">
              {averageRating.toFixed(1)}
            </span>
            <StarRating
              rating={averageRating}
              showValue={false}
              size="md"
            />
            <span className="text-xs text-muted-foreground">
              {ratingSummary.totalElements} reviews
            </span>
          </div>

          <div className="space-y-2 sm:col-span-2">
            {RATING_BREAKDOWN_ROWS.map(({ star, key }) => {
              const percent = ratingSummary[key];
              const isActive = selectedRating === star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setSelectedRating(isActive ? undefined : star)
                  }
                  aria-pressed={isActive}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-2 py-1 text-left transition-colors hover:bg-muted",
                    isActive && "bg-accent"
                  )}
                >
                  <span className="w-12 shrink-0 text-xs font-medium">
                    {star} star
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-rating"
                      style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                    {percent}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {reviewsQuery.isPending ? (
        <ListCardsSkeleton count={2} showRating />
      ) : reviewsQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load the reviews."
          onRetry={reviewsQuery.refetch}
        />
      ) : publishedReviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No reviews yet for this filter.
        </p>
      ) : (
        <div className="space-y-4">
          {publishedReviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="space-y-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-sm">
                    {review.student.firstName} {review.student.lastName}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <StarRating
                  rating={review.ratingStar}
                  showValue={false}
                  size="sm"
                />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {review.content}
                </p>
              </CardContent>
            </Card>
          ))}

          {reviewsQuery.hasNextPage && (
            <Button
              type="button"
              variant="outline"
              onClick={() => reviewsQuery.fetchNextPage()}
              disabled={reviewsQuery.isFetchingNextPage}
            >
              {reviewsQuery.isFetchingNextPage && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Load more reviews
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
