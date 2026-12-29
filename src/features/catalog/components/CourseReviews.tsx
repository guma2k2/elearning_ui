"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/ui/StarRating";
import { useCourseReviewsInfiniteQuery } from "@/features/catalog/api/catalogApi";
import { PersonAvatar } from "@/components/PersonAvatar";
import { RATING_BREAKDOWN_ROWS } from "@/features/catalog/rating";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";
import type { Review } from "@/types/review";
import { formatRating } from "@/utils/format";

function ReviewItem({ review }: { review: Review }) {
  const { formatDate } = useDateFormat();
  const { student } = review;
  const name = `${student.firstName} ${student.lastName}`;

  return (
    <li className="flex gap-4 border-t py-5">
      <PersonAvatar
        name={name}
        photo={student.photo}
        className="h-10 w-10 bg-muted"
      />
      <div className="flex min-w-0 max-w-[640px] flex-col gap-1.5">
        <p>
          <strong className="font-semibold">{name}</strong>{" "}
          <span className="text-muted-foreground">
            {formatDate(review.createdAt)}
          </span>
        </p>
        <StarRating rating={review.ratingStar} showValue={false} />
        <p className="whitespace-pre-line break-words">{review.content}</p>
      </div>
    </li>
  );
}

interface CourseReviewsProps {
  course: Course;
}

export function CourseReviews({ course }: CourseReviewsProps) {
  const language = useLanguage();
  const { coursePage } = useMessages();
  const [selectedStar, setSelectedStar] = useState<number | undefined>();
  const reviewsQuery = useCourseReviewsInfiniteQuery(course.id, selectedStar);
  const allReviewsQuery = useCourseReviewsInfiniteQuery(course.id);

  const percentages = allReviewsQuery.data?.pages[0];
  const reviews = reviewsQuery.data?.pages.flatMap((page) => page.content);

  return (
    <section id="reviews" className="scroll-mt-20 space-y-5">
      <h2 className="text-xl font-bold">{coursePage.reviews}</h2>

      <div className="grid gap-5 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="flex flex-col items-start gap-1">
          <p className="text-5xl font-bold tracking-tight">
            {formatRating(course.averageRating, language)}
          </p>
          <StarRating
            rating={course.averageRating}
            showValue={false}
            size="md"
          />
          <p className="text-muted-foreground">
            {coursePage.reviewCount(course.ratingCount)}
          </p>
        </div>

        {percentages && (
          <div>
            {RATING_BREAKDOWN_ROWS.map(({ star, key }) => {
              const percent = percentages[key];
              const isSelected = selectedStar === star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedStar(isSelected ? undefined : star)}
                  aria-pressed={isSelected}
                  aria-label={coursePage.showReviews(star, percent)}
                  className="grid h-8 w-full grid-cols-[44px_1fr_40px] items-center gap-3 rounded-md px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent"
                >
                  <span>{coursePage.stars(star)}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-rating"
                      style={{ width: `${percent}%` }}
                    />
                  </span>
                  <span className="text-right text-muted-foreground">
                    {percent}%
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {reviewsQuery.isPending && <ListCardsSkeleton count={2} showRating />}

      {reviewsQuery.isLoadingError && (
        <LoadErrorAlert
          title={coursePage.reviewsFailed}
          onRetry={reviewsQuery.refetch}
        />
      )}

      {reviews?.length === 0 && (
        <p className="border-t py-5 text-muted-foreground">
          {coursePage.noReviews}
        </p>
      )}

      {reviews && reviews.length > 0 && (
        <ul>
          {reviews.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </ul>
      )}

      {reviewsQuery.isFetchNextPageError ? (
        <LoadErrorAlert
          title={coursePage.reviewsFailed}
          onRetry={reviewsQuery.fetchNextPage}
        />
      ) : (
        reviewsQuery.hasNextPage && (
          <Button
            type="button"
            variant="outline"
            onClick={() => reviewsQuery.fetchNextPage()}
            disabled={reviewsQuery.isFetchingNextPage}
          >
            {reviewsQuery.isFetchingNextPage && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {coursePage.moreReviews}
          </Button>
        )
      )}
    </section>
  );
}
