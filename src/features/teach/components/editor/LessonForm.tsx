import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput, FormTextarea } from "@/components/Form";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveLessonMutation } from "@/features/teach/api/curriculumApi";
import { VideoField } from "@/features/teach/components/editor/VideoField";
import { KEEP_TYPED, REPLACE_TYPED } from "@/features/teach/formReset";
import {
  useVideoUpload,
  type UploadedVideo,
} from "@/features/teach/hooks/useVideoUpload";
import { OPEN_ITEM_ID } from "@/features/teach/openItem";
import {
  MAX_LESSON_TEXT_LENGTH,
  MAX_LESSON_TITLE_LENGTH,
  createLessonSchema,
  type LessonFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { LectureItem } from "@/types/course";

interface LessonFormProps {
  courseId: number;
  sectionId: number;
  /** Left out for a new lesson. */
  lesson?: LectureItem;
  isLocked: boolean;
  isBusy: boolean;
  onCreated: (lesson: LectureItem) => void;
}

export function LessonForm({
  courseId,
  sectionId,
  lesson,
  isLocked,
  isBusy,
  onCreated,
}: LessonFormProps) {
  const messages = useMessages();
  const { apiErrors, editor, settings } = messages;
  const { mutate, error, isPending, isSuccess } =
    useSaveLessonMutation(courseId);
  const submitOnce = useSubmitOnce(isPending);

  /** Undefined keeps the stored video, null removes it. */
  const [newVideo, setNewVideo] = useState<UploadedVideo | null>();
  const hasStoredVideo = Boolean(lesson?.videoId);
  const hasVideo = newVideo === undefined ? hasStoredVideo : newVideo !== null;
  const storedDuration = Math.ceil(lesson?.duration ?? 0);
  const isDurationUnknown =
    hasVideo && !(newVideo ? newVideo.duration : storedDuration);

  const { control, formState, handleSubmit, reset, resetField, setValue } =
    useForm<LessonFormValues>({
      resolver: zodResolver(createLessonSchema(messages, hasVideo)),
      values: {
        itemTitle: lesson?.title ?? "",
        lectureDetails: lesson?.lectureDetails ?? "",
        duration: storedDuration,
      },
      resetOptions: KEEP_TYPED,
    });
  const duration = useWatch({ control, name: "duration" });

  const changeVideo = (video: UploadedVideo | null) => {
    setNewVideo(video);
    setValue("duration", video?.duration ?? 0);
  };
  const videoUpload = useVideoUpload(changeVideo);
  const isUploading = videoUpload.upload?.status === "running";

  const isChanged = formState.isDirty || newVideo !== undefined || isUploading;
  useUnsavedChanges(
    isChanged ? (lesson?.title ?? editor.newLesson) : null,
    OPEN_ITEM_ID
  );

  const onSubmit = (values: LessonFormValues) =>
    submitOnce(() =>
      mutate(
        {
          id: lesson?.id,
          sectionId,
          title: values.itemTitle,
          lectureDetails: values.lectureDetails,
          duration: values.duration,
          newVideo,
        },
        {
          onSuccess: (saved) => {
            reset(values, REPLACE_TYPED);
            setNewVideo(undefined);
            if (!lesson) onCreated(saved);
          },
          onError: (reason) => {
            // Nobody used the uploaded video for a day, so it was deleted.
            if (getApiErrorCode(reason) === API_ERROR_CODES.VIDEO_NOT_FOUND) {
              setNewVideo(undefined);
              resetField("duration");
            }
          },
        }
      )
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={isLocked || isBusy} className="min-w-0">
        <FieldGroup className="gap-5">
          <FormInput
            control={control}
            name="itemTitle"
            label={editor.itemTitle}
            maxLength={MAX_LESSON_TITLE_LENGTH}
            className="scroll-mt-32"
          />
          <VideoField
            {...videoUpload}
            hasVideo={hasVideo}
            duration={duration}
            change={
              newVideo === undefined ? null : newVideo ? "new" : "removed"
            }
            hasStoredVideo={hasStoredVideo}
            isLocked={isLocked}
            onRemove={() => changeVideo(null)}
          />
          {isDurationUnknown && (
            <FormInput
              control={control}
              name="duration"
              type="number"
              min={1}
              label={editor.videoLength}
              description={editor.videoLengthHint}
            />
          )}
          <div className="space-y-1.5">
            <FormTextarea
              control={control}
              name="lectureDetails"
              label={editor.lessonText}
              placeholder={editor.lessonTextPlaceholder}
              rows={8}
              maxLength={MAX_LESSON_TEXT_LENGTH}
              aria-describedby="lesson-text-hint"
            />
            <p id="lesson-text-hint" className="text-xs text-muted-foreground">
              {editor.lessonTextHint}
            </p>
          </div>
        </FieldGroup>
      </fieldset>
      <div className="mt-5">
        <SettingsFooter
          submitLabel={lesson ? editor.saveLesson : editor.addLesson}
          isPending={isPending}
          disabled={isUploading || isBusy}
          isHidden={isLocked}
          error={
            error
              ? getApiErrorMessage(error, settings.saveFailed, {
                  ...apiErrors,
                  course_not_ready: editor.lastVideo,
                })
              : undefined
          }
          savedText={isSuccess && !isChanged ? settings.saved : undefined}
        />
      </div>
    </form>
  );
}
