"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { handleCourseError } from "@/features/admin/api/adminApi";
import { adminKeys } from "@/features/admin/api/adminKeys";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { LecturePost } from "@/types/admin";
import { uploadVideo } from "@/utils/media";

interface SaveLectureInput {
  id?: number;
  payload: LecturePost;
  videoFile: File | null;
}

/** Uploads the chosen video, if any, and then saves the lecture. Leaving the form stops the upload. */
export function useSaveLecture(courseId: number) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Kept, so that saving again after an error does not upload the file again.
  const uploadedRef = useRef<{ file: File; id: string } | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const sendVideo = async (file: File) => {
    const abort = new AbortController();
    abortRef.current = abort;
    if (uploadedRef.current?.file !== file) {
      setProgress(0);
      const id = await uploadVideo(file, abort.signal, setProgress);
      uploadedRef.current = { file, id };
    }
    const { id } = uploadedRef.current;
    try {
      await axiosClient.post(`/admin/videos/${id}/complete`, undefined, {
        signal: abort.signal,
      });
    } catch (error) {
      if (getApiErrorCode(error) === API_ERROR_CODES.VIDEO_NOT_FOUND) {
        uploadedRef.current = null;
      }
      throw error;
    }
    return id;
  };

  const mutation = useMutation({
    mutationFn: async ({ id, payload, videoFile }: SaveLectureInput) => {
      const body = videoFile
        ? { ...payload, video: await sendVideo(videoFile) }
        : payload;
      return id
        ? axiosClient.put(`/admin/lectures/${id}`, body)
        : axiosClient.post("/admin/lectures", body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.courseDetail(courseId),
      });
      toast.success("Lecture saved.");
    },
    onError: (error) => {
      if (axios.isCancel(error)) return;
      return handleCourseError(
        queryClient,
        courseId,
        error,
        "Unable to save lecture."
      );
    },
    onSettled: () => setProgress(null),
  });

  return {
    ...mutation,
    progress,
    cancelUpload: () => abortRef.current?.abort(),
  };
}
