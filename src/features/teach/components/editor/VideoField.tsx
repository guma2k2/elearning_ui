import { useState, type ChangeEvent } from "react";
import { Video } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Field";
import { FileUpload } from "@/components/ui/FileUpload";
import type { useVideoUpload } from "@/features/teach/hooks/useVideoUpload";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import { formatDuration } from "@/utils/format";
import { MAX_VIDEO_MB, VIDEO_TYPES, isAllowedVideo } from "@/utils/media";

interface VideoFieldProps extends ReturnType<typeof useVideoUpload> {
  hasVideo: boolean;
  /** In seconds. */
  duration: number;
  /** What saving does with the video. */
  change: "new" | "removed" | null;
  hasStoredVideo: boolean;
  isLocked: boolean;
  onRemove: () => void;
}

export function VideoField({
  hasVideo,
  duration,
  change,
  hasStoredVideo,
  isLocked,
  onRemove,
  upload,
  start,
  cancel,
}: VideoFieldProps) {
  const { apiErrors, common, editor } = useMessages();
  const [isRefused, setIsRefused] = useState(false);
  const isUploading = upload?.status === "running";

  const startAllowed = (file: File | null) => {
    if (!file) return;
    const isAllowed = isAllowedVideo(file);
    setIsRefused(!isAllowed);
    if (isAllowed) void start(file);
  };

  const handleReplace = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    // Choosing the same file again has to count as a change.
    event.target.value = "";
    startAllowed(file);
  };

  const renderField = () => {
    if (hasVideo && !isUploading) {
      return (
        <div className="space-y-2">
          <p className="font-medium">{editor.video}</p>
          <div className="flex flex-wrap items-center gap-3.5 rounded-lg border p-3">
            <span className="grid aspect-video w-28 shrink-0 place-items-center rounded-md bg-inverse text-inverse-foreground">
              <Video className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-[1_1_150px]">
              <p className="font-medium tabular-nums">
                {formatDuration(duration)}
              </p>
              <p className="text-xs text-muted-foreground">
                {editor.videoPrivate}
              </p>
            </div>
            {!isLocked && (
              <div className="flex gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center rounded-md border border-input bg-background px-3 font-medium hover:bg-accent has-disabled:pointer-events-none has-disabled:opacity-50 has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
                  {editor.videoReplace}
                  <input
                    type="file"
                    accept={VIDEO_TYPES.join(",")}
                    onChange={handleReplace}
                    className="sr-only"
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onRemove}
                >
                  {editor.videoRemove}
                </Button>
              </div>
            )}
          </div>
          {isRefused && <FieldError>{editor.videoRefused}</FieldError>}
        </div>
      );
    }
    if (isLocked) return null;
    return (
      <FileUpload
        label={editor.videoOptional}
        hint={editor.videoHint}
        accept={VIDEO_TYPES}
        maxSizeMb={MAX_VIDEO_MB}
        file={isUploading ? upload.file : null}
        progress={isUploading ? upload.progress : undefined}
        onFileChange={startAllowed}
        onReject={() => setIsRefused(true)}
        error={isRefused ? editor.videoRefused : undefined}
      />
    );
  };

  return (
    <div className="space-y-3">
      {upload?.status === "stopped" && (
        <Alert
          variant="warning"
          title={editor.uploadStopped}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => start(upload.file)}
            >
              {common.tryAgain}
            </Button>
          }
        >
          {getApiErrorMessage(
            upload.error,
            hasStoredVideo ? editor.keepsOldVideo : editor.noVideoYet,
            apiErrors
          )}
        </Alert>
      )}
      {renderField()}
      {isUploading && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-muted-foreground">{editor.keepPageOpen}</p>
          <Button type="button" variant="outline" size="sm" onClick={cancel}>
            {editor.cancelUpload}
          </Button>
        </div>
      )}
      {change && !isUploading && (
        <p role="status" className="text-xs text-muted-foreground">
          {change === "new" ? editor.videoReady : editor.videoRemoved}
        </p>
      )}
    </div>
  );
}
