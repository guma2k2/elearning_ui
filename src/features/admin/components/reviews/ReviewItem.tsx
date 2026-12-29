import { Check, Loader2, TriangleAlert } from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/ui/StarRating";
import { useApproveReviewMutation } from "@/features/admin/api/reviewsApi";
import type { ReviewFilters } from "@/features/admin/reviewFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PublicationStatus } from "@/types/course";
import type { AdminReview } from "@/types/review";
import { REVIEW_STATUS } from "@/utils/constants";

const STATUS_BADGES: Record<PublicationStatus, BadgeProps["variant"]> = {
  UNDER_REVIEW: "warning",
  PUBLISHED: "success",
  UNPUBLISHED: "secondary",
};

interface ReviewItemProps {
  review: AdminReview;
  /** Of the list that the review is in. */
  filters: ReviewFilters;
  onRefuse: () => void;
}

export function ReviewItem({ review, filters, onRefuse }: ReviewItemProps) {
  const { admin } = useMessages();
  const { formatDate } = useDateFormat();
  const { mutate, isPending } = useApproveReviewMutation(filters);
  const submitOnce = useSubmitOnce(isPending);
  const { status, reason, student } = review;
  const name = `${student.firstName} ${student.lastName}`;
  const isWaiting = status === REVIEW_STATUS.UNDER_REVIEW;
  const isApproved = status === REVIEW_STATUS.PUBLISHED;

  return (
    <li className="flex gap-4 py-5 first:pt-0">
      <PersonAvatar
        name={name}
        photo={student.photo}
        className="h-10 w-10 bg-accent text-primary"
      />
      <article className="flex min-w-0 max-w-[760px] flex-1 flex-col gap-2">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <h2 className="min-w-0 break-words font-normal">
            <strong className="font-semibold">{name}</strong>{" "}
            <span className="text-muted-foreground">
              {admin.reviews.on(review.course.title)}
            </span>
          </h2>
          <time
            dateTime={review.updatedAt}
            className="text-xs tabular-nums leading-5 text-muted-foreground"
          >
            {formatDate(review.updatedAt)}
          </time>
        </div>
        <div className="flex items-center gap-3">
          <StarRating rating={review.ratingStar} showValue={false} />
          <Badge variant={STATUS_BADGES[status]}>
            {admin.reviews.statuses[status]}
          </Badge>
        </div>
        <p className="whitespace-pre-line break-words text-base">
          {review.content}
        </p>
        {reason && (
          <p className="flex items-start gap-2 text-xs text-warning-subtle-foreground">
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 whitespace-pre-line break-words">
              {isWaiting ? admin.reviews.refusedBefore(reason) : reason}
            </span>
          </p>
        )}
        <div className="flex flex-wrap gap-1">
          {!isApproved && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label={admin.reviews.approveOf(name)}
              disabled={isPending}
              onClick={() => submitOnce(() => mutate(review))}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Check className="h-4 w-4" aria-hidden />
              )}
              {admin.check.approve}
            </Button>
          )}
          {(isWaiting || isApproved) && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-label={
                isApproved
                  ? admin.reviews.hide.of(name)
                  : admin.reviews.refuse.of(name)
              }
              disabled={isPending}
              onClick={onRefuse}
            >
              {isApproved
                ? admin.reviews.hide.button
                : admin.reviews.refuse.button}
            </Button>
          )}
        </div>
      </article>
    </li>
  );
}
