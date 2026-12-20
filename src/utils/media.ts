import { axiosClient } from "@/services/axiosClient";
import type { AttachmentFile } from "@/types/classroom";

export async function uploadMediaFile(
  file: File,
  type: "image" | "file" | "video"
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

export async function downloadAttachmentFile(
  file: AttachmentFile
): Promise<void> {
  const response = await axiosClient.get<Blob>("/medias/download", {
    params: {
      fileName: file.fileName,
      fileUrl: file.fileUrl,
    },
    responseType: "blob",
  });
  const blobUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = file.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}
