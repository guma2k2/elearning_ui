"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";

interface VideoLink {
  url: string;
  expiresAt: string;
}

export function useVideoLinkQuery(lectureId: number) {
  return useQuery({
    queryKey: ["video-link", lectureId],
    queryFn: async () => {
      const response = await axiosClient.get<VideoLink>(
        `/lectures/${lectureId}/video`
      );
      return response.data;
    },
    // A new link would restart the video, so it is only replaced on request.
    staleTime: Infinity,
    // Links expire, so none is kept for the next time the lecture is opened.
    gcTime: 0,
  });
}
