"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { MediaStorage } from "@/types/admin";

export const MEDIA_STORAGE_QUERY_KEY = ["media-storage"] as const;

/** Instructors can read it too. Only admins can change it. */
export function useMediaStorageQuery() {
  return useQuery({
    queryKey: MEDIA_STORAGE_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<MediaStorage>(
        "/admin/settings/media-storage"
      );
      return response.data;
    },
  });
}
