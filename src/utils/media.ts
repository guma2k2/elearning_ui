import axios, { type AxiosProgressEvent } from "axios";
import { axiosClient } from "@/services/axiosClient";
import type { VideoUpload } from "@/types/admin";

export const VIDEO_TYPES: readonly string[] = ["video/mp4", "video/webm"];
export const MAX_VIDEO_MB = 2048;

/** Everything a browser shows except SVG, which the API refuses. */
export const IMAGE_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];
export const MAX_IMAGE_MB = 5;

/** For the profile photo and the cover of a course. */
export const PHOTO_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export interface ChosenPhoto {
  file: File;
  url: string;
}

export function isAllowedVideo({ type, size }: File): boolean {
  return VIDEO_TYPES.includes(type) && size <= MAX_VIDEO_MB * 1024 * 1024;
}

/** Returns null for a file that is not allowed. */
export function choosePhoto(file: File): ChosenPhoto | null {
  const isAllowed =
    PHOTO_TYPES.includes(file.type) && file.size <= MAX_IMAGE_MB * 1024 * 1024;
  return isAllowed ? { file, url: URL.createObjectURL(file) } : null;
}

export const IMAGE_HINT = "JPG, PNG, WebP, AVIF or GIF, up to 5 MB";

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", "IMAGE");
  const response = await axiosClient.post<{ url: string }>(
    "/medias",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data.url;
}

/** Sends the file straight to the storage and returns the id of the ready video. */
export async function uploadVideo(
  file: File,
  signal: AbortSignal,
  onProgress: (percent: number) => void
): Promise<string> {
  const { data: upload } = await axiosClient.post<VideoUpload>(
    "/admin/videos",
    {
      fileName: file.name,
      contentType: file.type,
      contentLength: file.size,
    },
    { signal }
  );
  // The browser sets the length itself and refuses to let a page do it.
  const headers = Object.fromEntries(
    Object.entries(upload.headers).filter(
      ([name]) => name.toLowerCase() !== "content-length"
    )
  );
  await axios.put(upload.uploadUrl, file, {
    headers,
    signal,
    onUploadProgress: ({ loaded }: AxiosProgressEvent) =>
      onProgress(Math.floor((loaded / file.size) * 100)),
  });
  await axiosClient.post(`/admin/videos/${upload.id}/complete`, undefined, {
    signal,
  });
  return upload.id;
}

/** Returns the length in whole seconds, or null when the browser cannot tell it. */
export function readVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const finish = (seconds: number | null) => {
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () =>
      finish(Number.isFinite(video.duration) ? Math.ceil(video.duration) : null);
    video.onerror = () => finish(null);
    video.src = url;
  });
}
