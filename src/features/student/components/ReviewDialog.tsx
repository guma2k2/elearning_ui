"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Star } from "lucide-react";
import { FormBase, FormTextarea } from "@/components/Form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useResubmitReviewMutation,
  useSaveReviewMutation,
} from "@/features/student/api/studentApi";
import {
  reviewSchema,
  type ReviewFormValues,
} from "@/features/student/schemas/studentSchemas";
import type { LearningCourseItem } from "@/types/cart";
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
  item: LearningCourseItem;
  onClose: () => void;
}

export function ReviewDialog({ item, onClose }: ReviewDialogProps) {
  const { review } = item;
  const saveMutation = useSaveReviewMutation();
  const resubmitMutation = useResubmitReviewMutation();

  const { control, handleSubmit } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    values: {
      ratingStar: review?.ratingStar ?? 5,
      content: review?.content ?? "",
    },
  });

  const onSubmit = (values: ReviewFormValues) => {
    saveMutation.mutate(
      {
        reviewId: review?.id,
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

      {review?.status === "UNDER_REVIEW" && (
        <Alert
          variant="warning"
          title="Your review is waiting for approval."
          className="mb-4"
        />
      )}
      {review?.status === "UNPUBLISHED" && (
        <Alert
          variant="destructive"
          title="Your review is not published."
          className="mb-4"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-foreground"
              onClick={() => resubmitMutation.mutate(review.id)}
              disabled={resubmitMutation.isPending}
            >
              Submit for approval
            </Button>
          }
        >
          {review.reason && `Reason: ${review.reason}`}
        </Alert>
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
                        aria-pressed={star === currentRating}
                        className="rounded p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "h-7 w-7",
                            star <= currentRating
                              ? "fill-rating text-rating"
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
