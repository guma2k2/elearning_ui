import { axiosClient } from "@/services/axiosClient";

export async function uploadMediaFile(
  file: File,
  type: "IMAGE" | "VIDEO"
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  const response = await axiosClient.post<{ url: string }>(
    "/medias",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data.url;
}
