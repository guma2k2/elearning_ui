"use client";

import { useRef, useState } from "react";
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
import { FieldGroup } from "@/components/ui/Field";
import { FileUpload } from "@/components/ui/FileUpload";
import { useSaveLecture } from "@/features/teach/api/useSaveLecture";
import {
  createLectureSchema,
  type LectureFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import type { LectureItem } from "@/types/course";
import { MAX_VIDEO_MB, VIDEO_TYPES, readVideoDuration } from "@/utils/media";

interface LectureDialogProps {
  courseId: number;
  sectionId: number;
  lecture?: LectureItem;
  onClose: () => void;
}

export function LectureDialog({
  courseId,
  sectionId,
  lecture,
  onClose,
}: LectureDialogProps) {
  const saveMutation = useSaveLecture(courseId);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoError, setVideoError] = useState<string>();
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

  const handleVideoChange = async (video: File | null) => {
    chosenFileRef.current = video;
    setVideoError(undefined);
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
            <FileUpload
              label={
                lecture?.videoId
                  ? "Replace the video (optional)"
                  : "Video file (optional)"
              }
              hint="MP4 or WebM, up to 2 GB"
              accept={VIDEO_TYPES}
              maxSizeMb={MAX_VIDEO_MB}
              file={videoFile}
              onFileChange={handleVideoChange}
              onReject={setVideoError}
              progress={saveMutation.progress ?? undefined}
              error={videoError}
            />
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
        {saveMutation.progress === 100 && (
          <p role="status" className="mt-4 text-xs text-muted-foreground">
            Saving the video...
          </p>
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
