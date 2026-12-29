"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { FormBase, FormTextarea } from "@/components/Form";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/Field";
import {
  ReviewNotSentError,
  useSendReviewMutation,
} from "@/features/student/api/studentApi";
import {
  MAX_REVIEW_LENGTH,
  reviewSchema,
  type ReviewFormValues,
} from "@/features/student/schemas/studentSchemas";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { LearningCourseItem } from "@/types/cart";
import { cn } from "@/utils/cn";

const STARS = [1, 2, 3, 4, 5] as const;

interface StarPickerProps {
  name: string;
  value: number;
  onChange: (star: number) => void;
}

function StarPicker({ name, value, onChange }: StarPickerProps) {
  const { review: texts } = useMessages();
  const chosen = STARS.find((star) => star === value);

  return (
    <FieldSet>
      <FieldLegend variant="label" className="mb-1">
        {texts.rating}
      </FieldLegend>
      <div className="flex flex-wrap items-center gap-1">
        {STARS.map((star) => (
          <label
            key={star}
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-md hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={star === value}
              onChange={() => onChange(star)}
              aria-label={texts.stars[star]}
              className="sr-only"
            />
            <Star
              aria-hidden
              className={cn(
                "h-7 w-7",
                star <= value ? "fill-rating text-rating" : "text-input"
              )}
            />
          </label>
        ))}
        <span className="pl-2 text-muted-foreground">
          {chosen ? texts.stars[chosen] : texts.chooseStars}
        </span>
      </div>
    </FieldSet>
  );
}

interface ReviewDialogProps {
  item: LearningCourseItem;
  onClose: () => void;
}

export function ReviewDialog({ item, onClose }: ReviewDialogProps) {
  const language = useLanguage();
  const { apiErrors, review: texts } = useMessages();
  const { course, review } = item;
  const sendMutation = useSendReviewMutation();

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      ratingStar: review?.ratingStar ?? 0,
      content: review?.content ?? "",
    },
  });
  const content = useWatch({ control, name: "content" });

  const onSubmit = (values: ReviewFormValues) => {
    sendMutation.mutate(
      { courseId: course.id, review, ...values },
      { onSuccess: onClose }
    );
  };

  const { error, isPending } = sendMutation;
  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();
  const isNotSent = error instanceof ReviewNotSentError;

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{review ? texts.editTitle : texts.newTitle}</DialogTitle>
        <DialogDescription>{course.title}</DialogDescription>
      </DialogHeader>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 text-sm"
      >
        {review?.status === "UNPUBLISHED" && (
          <Alert variant="destructive" title={texts.refusedTitle}>
            {review.reason && (
              <p className="whitespace-pre-line break-words">
                {texts.reason(review.reason)}
              </p>
            )}
            <p>{texts.refusedText}</p>
          </Alert>
        )}
        {review?.status === "UNDER_REVIEW" && (
          <Alert variant="warning" title={texts.checkingTitle}>
            {texts.checkingText}
          </Alert>
        )}

        <FieldGroup className="gap-5">
          <FormBase control={control} name="ratingStar">
            {(field) => (
              <StarPicker
                name={field.name}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          </FormBase>
          <div className="space-y-1.5">
            <FormTextarea
              control={control}
              name="content"
              label={texts.content}
              rows={5}
              maxLength={MAX_REVIEW_LENGTH}
            />
            <p className="text-right text-xs tabular-nums text-muted-foreground">
              {content.length.toLocaleString(language)} /{" "}
              {MAX_REVIEW_LENGTH.toLocaleString(language)}
            </p>
          </div>
        </FieldGroup>

        <p className="text-xs text-muted-foreground">{texts.checkedNote}</p>

        {error && (
          <Alert
            variant="destructive"
            title={isNotSent ? texts.notSentTitle : texts.failedTitle}
          >
            {getApiErrorCode(error) === API_ERROR_CODES.REVIEW_ALREADY_EXISTS
              ? texts.alreadyExists
              : getApiErrorMessage(
                  isNotSent ? error.cause : error,
                  texts.tryAgain,
                  apiErrors
                )}
          </Alert>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={close}
            disabled={isPending}
          >
            {texts.cancel}
          </Button>
          <SubmitButton isPending={isPending} disabled={!isValid}>
            {texts.send}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
