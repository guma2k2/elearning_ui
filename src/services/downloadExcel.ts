import { axiosClient } from "@/services/axiosClient";

export async function downloadExcel(
  path: string,
  params: Record<string, string | number | undefined>,
  fileName: string
): Promise<void> {
  const { data } = await axiosClient.get<Blob>(path, {
    params,
    responseType: "blob",
    // Asked for JSON, which is the default of axios, the API labels the Excel
    // file as JSON, and then the proxy cannot read it.
    headers: { Accept: "*/*" },
  });
  const url = URL.createObjectURL(
    new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
