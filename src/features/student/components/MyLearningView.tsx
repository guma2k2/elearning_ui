"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, PlayCircle } from "lucide-react";
import { CourseImage } from "@/components/CourseImage";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import { useMyLearningQuery } from "@/features/student/api/studentApi";
import { ReviewDialog } from "@/features/student/components/ReviewDialog";
import { ROUTES, courseLearningRoute } from "@/utils/constants";

export function MyLearningView() {
  const learningQuery = useMyLearningQuery();
  const [reviewItemId, setReviewItemId] = useState<number | null>(null);

  if (learningQuery.isPending) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-52" />
        <CardGridSkeleton count={4} showProgress />
      </div>
    );
  }

  if (learningQuery.isLoadingError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">My learning</h1>
        <LoadErrorAlert
          title="Unable to load your courses."
          onRetry={learningQuery.refetch}
        />
      </div>
    );
  }

  const items = learningQuery.data;
  const reviewItem = items.find((item) => item.id === reviewItemId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My learning</h1>
          <p className="text-sm text-muted-foreground">
            {items.length} enrolled course{items.length === 1 ? "" : "s"}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={ROUTES.COURSES_SEARCH}>Browse more courses</Link>
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <BookOpen className="h-8 w-8 text-muted-foreground" />
          <p className="font-medium">You have not enrolled in any courses yet</p>
          <Button asChild>
            <Link href={ROUTES.COURSES_SEARCH}>Explore courses</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const progress = Math.min(100, Math.max(0, item.percentFinished));

            return (
              <Card
                key={item.id}
                className="flex h-full flex-col overflow-hidden"
              >
                <Link
                  href={courseLearningRoute(item.course.slug)}
                  className="relative aspect-video w-full bg-muted"
                >
                  <CourseImage
                    course={item.course}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                </Link>

                <CardContent className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <Link
                      href={courseLearningRoute(item.course.slug)}
                      className="line-clamp-2 text-sm font-semibold hover:text-primary"
                    >
                      {item.course.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.course.createdBy}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Progress
                      value={progress}
                      label={`Progress in ${item.course.title}`}
                      showValue
                    />
                    <button
                      type="button"
                      onClick={() => setReviewItemId(item.id)}
                      aria-label={`${item.review ? "Edit your rating of" : "Rate"} ${item.course.title}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      {item.review ? (
                        <StarRating
                          rating={item.review.ratingStar}
                          showValue={false}
                          size="sm"
                        />
                      ) : (
                        "Leave a rating"
                      )}
                    </button>
                  </div>

                  <div className="mt-auto pt-2">
                    <Button size="sm" className="w-full" asChild>
                      <Link href={courseLearningRoute(item.course.slug)}>
                        <PlayCircle className="h-3.5 w-3.5" />
                        Learn
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {reviewItem && (
        <ReviewDialog
          item={reviewItem}
          onClose={() => setReviewItemId(null)}
        />
      )}
    </div>
  );
}
