"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type {
  CourseAssignPromotion,
  Promotion,
  PromotionPost,
} from "@/types/admin";
import type { PageResponse } from "@/types/api";

const PAGE_SIZE = 10;
const SEARCH_PAGE_SIZE = 100;

const PROMOTIONS_KEY = ["admin", "promotions"] as const;

async function fetchPromotions(pageNum: number, pageSize: number) {
  const response = await axiosClient.get<PageResponse<Promotion>>(
    "/admin/promotions/paging",
    { params: { pageNum, pageSize } }
  );
  return response.data;
}

export function usePromotionsQuery(pageNum: number) {
  return useQuery({
    queryKey: [...PROMOTIONS_KEY, "list", pageNum],
    queryFn: () => fetchPromotions(pageNum, PAGE_SIZE),
  });
}

/** The API has no request for one promotion. Null when it does not exist. */
async function findPromotion(promotionId: number): Promise<Promotion | null> {
  let totalPages = 1;
  for (let pageNum = 0; pageNum < totalPages; pageNum++) {
    const page = await fetchPromotions(pageNum, SEARCH_PAGE_SIZE);
    const promotion = page.content.find(({ id }) => id === promotionId);
    if (promotion) return promotion;
    totalPages = page.totalPages;
  }
  return null;
}

export function usePromotionQuery(promotionId: number) {
  return useQuery({
    queryKey: [...PROMOTIONS_KEY, "one", promotionId],
    queryFn: () => findPromotion(promotionId),
  });
}

/** Without an id, a new promotion is created. */
export function useSavePromotionMutation(promotionId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PromotionPost) => {
      const response = promotionId
        ? await axiosClient.put<Promotion>(
            `/admin/promotions/${promotionId}`,
            payload
          )
        : await axiosClient.post<Promotion>("/admin/promotions", payload);
      return response.data;
    },
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PROMOTIONS_KEY });
    },
  });
}

export function useDeletePromotionMutation(promotionId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axiosClient.delete(`/admin/promotions/${promotionId}`),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PROMOTIONS_KEY });
    },
  });
}

const promotionCoursesKey = (promotionId: number) =>
  [...PROMOTIONS_KEY, "courses", promotionId] as const;

export function usePromotionCoursesQuery(promotionId: number) {
  return useQuery({
    queryKey: promotionCoursesKey(promotionId),
    queryFn: async () => {
      const response = await axiosClient.get<CourseAssignPromotion[]>(
        `/admin/courses/promotions/${promotionId}`
      );
      return response.data;
    },
    // Other promotions decide which courses can be added.
    staleTime: 0,
  });
}

/** Adds a course to a promotion, or removes it from there. */
export function useTogglePromotionCourseMutation(
  promotionId: number,
  { id: courseId, assigned }: CourseAssignPromotion
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      assigned
        ? axiosClient.delete(
            `/admin/remove/course/${courseId}/from/promotion/${promotionId}`
          )
        : axiosClient.post(
            `/admin/add/course/${courseId}/to/promotion/${promotionId}`
          ),
    // Also after an error, because someone else may have changed it first.
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: promotionCoursesKey(promotionId),
      }),
  });
}
