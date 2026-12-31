"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { MediaStorage } from "@/types/admin";
import { MEDIA_STORAGE_QUERY_KEY } from "@/utils/constants";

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
