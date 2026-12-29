"use client";

import { useId, useState, type DragEvent } from "react";
import { FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

const BYTES_PER_MB = 1024 * 1024;

export interface FileUploadProps {
  label: string;
  /** Which files are allowed, in words, such as "JPG or PNG, up to 5 MB". */
  hint: string;
  /** Media types, such as "video/mp4". */
  accept: readonly string[];
  maxSizeMb: number;
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** Called with a message when a file has the wrong type or is too large. */
  onReject: (message: string) => void;
  /** From 0 to 100 while the file uploads. */
  progress?: number;
  error?: string;
}

export function FileUpload({
  label,
  hint,
  accept,
  maxSizeMb,
  file,
  onFileChange,
  onReject,
  progress,
  error,
}: FileUploadProps) {
  const { fileUpload } = useMessages();
  const id = useId();
  const [isDragging, setIsDragging] = useState(false);
  const isUploading = progress !== undefined;

  const choose = (chosen: File | undefined) => {
    if (!chosen) return;
    if (!accept.includes(chosen.type)) {
      onReject(fileUpload.wrongType);
    } else if (chosen.size > maxSizeMb * BYTES_PER_MB) {
      onReject(fileUpload.tooBig(maxSizeMb));
    } else {
      onFileChange(chosen);
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    // A disabled fieldset around the field does not stop a drop.
    if (event.currentTarget.control?.matches(":disabled")) return;
    choose(event.dataTransfer.files[0]);
  };

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-sm font-medium leading-snug">
        {label}
      </p>
      {file ? (
        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / BYTES_PER_MB).toFixed(1)} MB
              </p>
            </div>
            {!isUploading && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onFileChange(null)}
                aria-label={fileUpload.remove(file.name)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {isUploading && (
            <Progress
              value={progress}
              label={fileUpload.uploading(file.name)}
              showValue
            />
          )}
        </div>
      ) : (
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-input p-6 text-center text-sm hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-disabled:pointer-events-none has-disabled:opacity-50",
            isDragging && "border-primary bg-accent",
            error && "border-destructive"
          )}
        >
          <FileUp className="mb-1 h-5 w-5 text-muted-foreground" aria-hidden />
          <span>
            <span className="font-medium text-primary">
              {fileUpload.choose}
            </span>{" "}
            {fileUpload.orDrop}
          </span>
          <span id={`${id}-hint`} className="text-xs text-foreground">
            {hint}
          </span>
          <input
            type="file"
            accept={accept.join(",")}
            aria-labelledby={`${id}-label`}
            aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
            aria-invalid={Boolean(error)}
            onChange={(event) => choose(event.target.files?.[0])}
            className="sr-only"
          />
        </label>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
