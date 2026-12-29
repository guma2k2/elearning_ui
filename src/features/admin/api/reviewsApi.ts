"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  REVIEW_VIEW_STATUSES,
  type ReviewFilters,
} from "@/features/admin/reviewFilters";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage, type PageResponse } from "@/types/api";
import type { AdminReview } from "@/types/review";
import { REVIEW_STATUS } from "@/utils/constants";

const PAGE_SIZE = 10;

const REVIEWS_KEY = ["admin", "reviews"] as const;

function reviewsQueryOptions(
  { view, keyword, pageNum }: ReviewFilters,
  pageSize = PAGE_SIZE
) {
  return queryOptions({
    queryKey: [...REVIEWS_KEY, { view, keyword, pageNum, pageSize }],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<AdminReview>>(
        "/admin/reviews/paging",
        {
          params: {
            pageNum,
            pageSize,
            keyword: keyword || undefined,
            status: REVIEW_VIEW_STATUSES[view],
          },
        }
      );
      return response.data;
    },
    // Students and other admins change the reviews too.
    staleTime: 0,
  });
}

export function useReviewsQuery(filters: ReviewFilters) {
  return useQuery(reviewsQueryOptions(filters));
}

/** The API has no request for a number alone. */
export function useWaitingReviewCount(): number | undefined {
  const { data } = useQuery(
    reviewsQueryOptions({ view: "waiting", keyword: "", pageNum: 0 }, 1)
  );
  return data?.totalElements;
}

/** Approves a review only if it is still the one that the admin has read. */
export function useApproveReviewMutation(filters: ReviewFilters) {
  const queryClient = useQueryClient();
  const { admin, apiErrors, teach } = useMessages();

  return useMutation({
    mutationFn: async (review: AdminReview) => {
      // There is no request for a single review. This also updates the list.
      const { content } = await queryClient.fetchQuery(
        reviewsQueryOptions(filters)
      );
      const current = content.find(({ id }) => id === review.id);
      if (
        current?.content !== review.content ||
        current.ratingStar !== review.ratingStar ||
        current.status !== review.status
      ) {
        return false;
      }
      await axiosClient.put(`/admin/reviews/${review.id}/status`, {
        status: REVIEW_STATUS.PUBLISHED,
      });
      return true;
    },
    onSuccess: (isApproved) => {
      if (isApproved) {
        toast.success(admin.reviews.approved);
      } else {
        toast.error(admin.reviews.changed);
      }
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, teach.tryLater, apiErrors)),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: REVIEWS_KEY });
    },
  });
}

/** Refuses a review, or hides an approved one. */
export function useRefuseReviewMutation(reviewId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      axiosClient.put(`/admin/reviews/${reviewId}/status`, {
        status: REVIEW_STATUS.UNPUBLISHED,
        reason,
      }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: REVIEWS_KEY });
    },
  });
}
