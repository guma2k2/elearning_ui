"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormInput, FormTextarea } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldError, FieldGroup } from "@/components/ui/Field";
import { useSaveLecture } from "@/features/admin/hooks/useSaveLecture";
import {
  createLectureSchema,
  type LectureFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { LectureItem } from "@/types/course";
import {
  MAX_VIDEO_BYTES,
  VIDEO_TYPES,
  readVideoDuration,
} from "@/utils/media";

interface LectureDialogProps {
  courseId: number;
  sectionId: number;
  lecture?: LectureItem;
  onClose: () => void;
}

function getVideoError(file: File): string | null {
  if (!VIDEO_TYPES.includes(file.type)) {
    return "Choose an MP4 or WebM video.";
  }
  return file.size > MAX_VIDEO_BYTES
    ? "The video cannot be bigger than 2 GB."
    : null;
}

export function LectureDialog({
  courseId,
  sectionId,
  lecture,
  onClose,
}: LectureDialogProps) {
  const saveMutation = useSaveLecture(courseId);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const chosenFileRef = useRef<File | null>(null);

  const savedDuration = lecture?.duration ?? 0;
  const hasVideo = videoFile !== null || Boolean(lecture?.videoId);
  const { control, handleSubmit, setValue } = useForm<LectureFormValues>({
    resolver: zodResolver(createLectureSchema(hasVideo)),
    defaultValues: {
      title: lecture?.title ?? "",
      lectureDetails: lecture?.lectureDetails ?? "",
      number: lecture?.number ?? 1,
      duration: savedDuration,
    },
  });

  const handleVideoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    const error = file && getVideoError(file);
    const video = error ? null : file;
    chosenFileRef.current = video;
    setVideoError(error);
    setVideoFile(video);
    setValue("duration", video ? 0 : savedDuration);
    if (!video) return;

    const duration = await readVideoDuration(video);
    if (chosenFileRef.current !== video) return;
    if (duration) {
      setValue("duration", duration, { shouldValidate: true });
    } else {
      setVideoError(
        "The length of this video cannot be read. Enter it in seconds."
      );
    }
  };

  const onSave = (values: LectureFormValues) => {
    // The chosen file was refused, so saving would silently leave it out.
    if (videoError && !videoFile) return;
    saveMutation.mutate(
      {
        id: lecture?.id,
        videoFile,
        payload: {
          ...values,
          sectionId,
          video: lecture?.videoId ?? undefined,
        },
      },
      { onSuccess: onClose }
    );
  };

  // A click next to the form must not stop a long upload.
  const handleOpenChange = () => {
    if (!saveMutation.isPending) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>{lecture ? "Edit lecture" : "Add lecture"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSave)} noValidate>
        <fieldset disabled={saveMutation.isPending}>
          <FieldGroup className="gap-4">
            <FormInput control={control} name="title" label="Title" />
            <FormInput
              control={control}
              name="number"
              label="Order number"
              type="number"
            />
            <div className="space-y-1.5">
              <label htmlFor="lecture-video" className="text-sm font-medium">
                {lecture?.videoId
                  ? "Replace the video (optional)"
                  : "Video file (optional)"}
              </label>
              <input
                id="lecture-video"
                type="file"
                accept={VIDEO_TYPES.join(",")}
                onChange={handleVideoChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
              <p className="text-xs text-muted-foreground">
                MP4 or WebM, at most 2 GB.
              </p>
              {videoError && <FieldError>{videoError}</FieldError>}
            </div>
            <FormInput
              control={control}
              name="duration"
              label="Duration (seconds)"
              type="number"
            />
            <FormTextarea
              control={control}
              name="lectureDetails"
              label="Details"
              rows={3}
            />
          </FieldGroup>
        </fieldset>
        {saveMutation.progress !== null && (
          <div className="mt-4 space-y-1.5" role="status">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary"
                style={{ width: `${saveMutation.progress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {saveMutation.progress < 100
                ? `Uploading the video: ${saveMutation.progress}%`
                : "Saving the video..."}
            </p>
          </div>
        )}
        <DialogFooter>
          {saveMutation.progress !== null && (
            <Button
              type="button"
              variant="outline"
              onClick={saveMutation.cancelUpload}
            >
              Cancel upload
            </Button>
          )}
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Save lecture
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
