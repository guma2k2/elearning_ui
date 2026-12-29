import { useEffect, useRef, useState } from "react";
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
      if (!signal.aborted) setUpload({ status: "stopped", file, error });
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setUpload(null);
  };

  return { upload, start, cancel };
}
