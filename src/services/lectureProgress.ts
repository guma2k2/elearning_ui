import { axiosClient } from "@/services/axiosClient";
import type { LearningLecturePost, LectureProgress } from "@/types/learning";

/** With `keepalive`, the browser finishes the request after the page is closed. */
export async function saveLectureProgress(
  payload: LearningLecturePost,
  { keepalive = false } = {}
): Promise<LectureProgress> {
  const response = await axiosClient.post<LectureProgress>(
    "/learning-lectures",
    payload,
    keepalive ? { adapter: "fetch", fetchOptions: { keepalive: true } } : {}
  );
  return response.data;
}
