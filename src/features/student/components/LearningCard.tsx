import Link from "next/link";
import { CertificateButton } from "@/components/certificates/CertificateButton";
import { CourseImage } from "@/components/CourseImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { StarRating } from "@/components/ui/StarRating";
import { useMessages } from "@/i18n/LanguageProvider";
import type { LearningCourseItem } from "@/types/cart";
import { courseLearningRoute } from "@/utils/constants";

interface LearningCardProps {
  item: LearningCourseItem;
  onReview: () => void;
}

export function LearningCard({ item, onReview }: LearningCardProps) {
  const { getCertificate, home, myLearning } = useMessages();
  const { course, percentFinished, review, certificateStatus } = item;
  const isFinished = percentFinished === 100;

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      <Link
        href={courseLearningRoute(course.slug)}
        className="group flex flex-1 flex-col rounded-t-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="relative aspect-video bg-muted">
          <CourseImage
            course={course}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
          />
        </span>
        <span className="flex flex-1 flex-col gap-1 px-4 pb-3 pt-4">
          <strong className="break-words text-base font-semibold leading-snug group-hover:text-primary">
            {course.title}
          </strong>
          <span className="text-xs text-muted-foreground">
            {course.createdBy}
          </span>
        </span>
        <div className="px-4 pb-3.5">
          <Progress
            value={percentFinished}
            label={home.progressIn(course.title)}
          />
          <p className="flex justify-between gap-2 pt-2">
            <span className="tabular-nums text-muted-foreground">
              {isFinished
                ? myLearning.finished
                : myLearning.percentDone(percentFinished)}
            </span>
            <span className="font-medium text-primary group-hover:underline">
              {percentFinished === 0
                ? myLearning.start
                : isFinished
                  ? myLearning.open
                  : myLearning.continue}
            </span>
          </p>
        </div>
      </Link>

      {(certificateStatus === "READY" || certificateStatus === "ISSUED") && (
        <div className="px-4 pb-3.5">
          <CertificateButton item={item} />
        </div>
      )}
      {certificateStatus === "REVOKED" && (
        <p className="px-4 pb-3.5 text-muted-foreground">
          {getCertificate.revoked}
        </p>
      )}

      <div className="flex min-h-11 flex-wrap items-center gap-2 border-t py-1 pl-4 pr-3">
        {review && (
          <>
            <span className="sr-only">{myLearning.yourRating}</span>
            <StarRating rating={review.ratingStar} showValue={false} size="md" />
          </>
        )}
        {review?.status === "UNDER_REVIEW" && (
          <Badge variant="warning">{myLearning.beingChecked}</Badge>
        )}
        {review?.status === "UNPUBLISHED" && (
          <Badge variant="destructive">{myLearning.notPublished}</Badge>
        )}
        <Button
          type="button"
          variant="link"
          size="sm"
          className="ml-auto px-1"
          onClick={onReview}
          aria-label={
            review
              ? myLearning.editReview(course.title)
              : myLearning.rateCourse(course.title)
          }
        >
          {review ? myLearning.edit : myLearning.rate}
        </Button>
      </div>
    </li>
  );
}
