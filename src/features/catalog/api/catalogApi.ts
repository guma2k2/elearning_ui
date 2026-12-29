"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/features/catalog/api/catalogKeys";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage, type PageResponse } from "@/types/api";
import type { CartItem, LearningCourseItem } from "@/types/cart";
import type { Course, CourseListItem } from "@/types/course";
import type { PageReviewResponse } from "@/types/review";

export function useCoursesByCategoryQuery(categoryName?: string) {
  return useQuery({
    queryKey: catalogKeys.coursesByCategory(categoryName ?? ""),
    queryFn: async () => {
      const response = await axiosClient.get<CourseListItem[]>(
        `/courses/category/${encodeURIComponent(categoryName ?? "")}`
      );
      return response.data;
    },
    enabled: categoryName !== undefined,
  });
}

export function useBestSellerCoursesQuery() {
  return useQuery({
    queryKey: catalogKeys.bestSellers(),
    queryFn: async () => {
      const response = await axiosClient.get<CourseListItem[]>(
        "/orders/beseller-courses"
      );
      return response.data;
    },
  });
}

export function useCourseSearchQuery(queryString: string) {
  return useQuery({
    queryKey: catalogKeys.search(queryString),
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<CourseListItem>>(
        `/courses/search?${queryString}`
      );
      return response.data;
    },
  });
}

export function useCourseDetailQuery(courseId: number) {
  return useQuery({
    queryKey: catalogKeys.courseDetail(courseId),
    queryFn: async () => {
      const response = await axiosClient.get<Course>(`/courses/${courseId}`);
      return response.data;
    },
  });
}

export function useCourseReviewsInfiniteQuery(
  courseId: number,
  ratingStar?: number
) {
  return useInfiniteQuery({
    queryKey: catalogKeys.courseReviews(courseId, ratingStar),
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const response = await axiosClient.get<PageReviewResponse>(
        `/reviews/search/${courseId}`,
        {
          params: {
            pageNum: pageParam,
            ratingStar: ratingStar ?? null,
          },
        }
      );
      return response.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pageNumber + 1 < lastPage.totalPages
        ? lastPage.pageNumber + 1
        : undefined,
  });
}

export function useMyLearningPreviewQuery(enabled: boolean) {
  return useQuery({
    queryKey: catalogKeys.myLearning(),
    queryFn: async () => {
      const response = await axiosClient.get<LearningCourseItem[]>(
        "/learning-course/student"
      );
      return response.data;
    },
    enabled,
  });
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, buying } = useMessages();

  return useMutation({
    mutationFn: async (courseId: number) => {
      const response = await axiosClient.post<CartItem>(
        `/carts/add-to-cart/course/${courseId}`
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: catalogKeys.carts() });
      toast.success(buying.added);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, buying.addFailed, apiErrors));
    },
  });
}

export function useEnrollFreeCourseMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, buying } = useMessages();

  return useMutation({
    mutationFn: async (courseId: number) => {
      await axiosClient.post("/learning-course", null, {
        params: { courseId },
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: catalogKeys.myLearning() });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, buying.enrollFailed, apiErrors));
    },
  });
}
