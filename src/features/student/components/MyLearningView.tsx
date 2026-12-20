"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  BookOpen,
  Loader2,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";
import { FormBase, FormTextarea } from "@/components/Form";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import {
  useMyLearningQuery,
  useResubmitReviewMutation,
  useSaveReviewMutation,
} from "@/features/student/api/studentApi";
import {
  reviewSchema,
  type ReviewFormValues,
} from "@/features/student/schemas/studentSchemas";
import type { LearningCourseItem } from "@/types/cart";
import {
  ROUTES,
  classroomCourseRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { cn } from "@/utils/cn";

const STAR_OPTIONS = [1, 2, 3, 4, 5] as const;

const RATING_LABELS: Readonly<Record<number, string>> = {
  1: "Awful, not what I expected at all",
  2: "Poor, pretty disappointed",
  3: "Average, could be better",
  4: "Good, what I expected",
  5: "Amazing, above expectations!",
};

interface ReviewDialogProps {
  item: LearningCourseItem | null;
  onClose: () => void;
}

function ReviewDialog({ item, onClose }: ReviewDialogProps) {
  const saveMutation = useSaveReviewMutation();
  const resubmitMutation = useResubmitReviewMutation();

  const { control, handleSubmit } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    values: {
      ratingStar: item?.review?.ratingStar ?? 5,
      content: item?.review?.content ?? "",
    },
  });

  if (!item) {
    return null;
  }

  const onSubmit = (values: ReviewFormValues) => {
    saveMutation.mutate(
      {
        reviewId: item.review?.id,
        courseId: item.course.id,
        ratingStar: values.ratingStar,
        content: values.content,
      },
      {
        onSuccess: onClose,
      }
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogHeader>
        <DialogTitle>Rate this course</DialogTitle>
        <DialogDescription>{item.course.title}</DialogDescription>
      </DialogHeader>

      {item.review && item.review.status !== "PUBLISHED" && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 p-3 text-xs">
          <Badge variant="secondary">{item.review.status}</Badge>
          {item.review.status === "UNPUBLISHED" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => resubmitMutation.mutate(item.review!.id)}
              disabled={resubmitMutation.isPending}
            >
              Submit for approval
            </Button>
          )}
          {item.review.status === "UNPUBLISHED" && item.review.reason && (
            <p className="flex w-full items-center gap-1.5 text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              Rejected reason: {item.review.reason}
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <FormBase control={control} name="ratingStar" label="Your rating">
            {(field) => {
              const currentRating = Number(field.value) || 0;
              return (
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    {STAR_OPTIONS.map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => field.onChange(star)}
                        aria-label={`Rate ${star} stars`}
                        className="rounded p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "h-7 w-7",
                            star <= currentRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/40"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {RATING_LABELS[Math.round(currentRating)] ?? ""}
                  </p>
                </div>
              );
            }}
          </FormBase>

          <FormTextarea
            control={control}
            name="content"
            label="Your review"
            rows={4}
            placeholder="Tell us about your personal experience taking this course."
          />
        </FieldGroup>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Save review
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

export function MyLearningView() {
  const learningQuery = useMyLearningQuery();
  const [activeReviewItem, setActiveReviewItem] =
    useState<LearningCourseItem | null>(null);

  if (learningQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-52" />
        <CardGridSkeleton count={4} showProgress />
      </div>
    );
  }

  const items = learningQuery.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Learning</h1>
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
            const imageSrc = item.course.image || "/images/banner-udemy.jpg";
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
                  <Image
                    src={imageSrc}
                    alt={item.course.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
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
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{progress}% complete</span>
                      <button
                        type="button"
                        onClick={() => setActiveReviewItem(item)}
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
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
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                    <Button size="sm" asChild>
                      <Link href={courseLearningRoute(item.course.slug)}>
                        <PlayCircle className="h-3.5 w-3.5" />
                        Learn
                      </Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={classroomCourseRoute(item.course.id)}>
                        <Users className="h-3.5 w-3.5" />
                        Class
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ReviewDialog
        item={activeReviewItem}
        onClose={() => setActiveReviewItem(null)}
      />
    </div>
  );
}
