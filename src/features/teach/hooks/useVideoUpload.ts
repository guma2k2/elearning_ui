import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MEDIA_STORAGE_QUERY_KEY } from "@/features/teach/api/mediaStorageApi";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { readVideoDuration, uploadVideo } from "@/utils/media";

export interface UploadedVideo {
  id: string;
  /** In whole seconds, or null when the browser can't tell it. */
  duration: number | null;
}

type VideoUpload =
  | { status: "running"; file: File; progress: number }
  | { status: "stopped"; file: File; error: unknown };

/** Uploads a video as soon as it is chosen. Leaving the form stops it. */
export function useVideoUpload(onUploaded: (video: UploadedVideo) => void) {
  const [upload, setUpload] = useState<VideoUpload | null>(null);
  const queryClient = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const start = async (file: File) => {
    abortRef.current?.abort();
    const { signal } = (abortRef.current = new AbortController());
    setUpload({ status: "running", file, progress: 0 });
    try {
      const [id, duration] = await Promise.all([
        uploadVideo(file, signal, (progress) =>
          setUpload({ status: "running", file, progress })
        ),
        readVideoDuration(file),
      ]);
      if (signal.aborted) return;
      setUpload(null);
      onUploaded({ id, duration });
    } catch (error) {
      if (signal.aborted) return;
      setUpload({ status: "stopped", file, error });
      if (getApiErrorCode(error) === API_ERROR_CODES.MAX_UPLOAD_SIZE_EXCEEDED) {
        // An admin has lowered the limit since it was loaded.
        void queryClient.invalidateQueries({
          queryKey: MEDIA_STORAGE_QUERY_KEY,
        });
      }
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setUpload(null);
  };

  return { upload, start, cancel };
}
