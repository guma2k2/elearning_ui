"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/features/catalog/api/catalogKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem, Coupon, LearningCourseItem } from "@/types/cart";
import type { CategoryWithChildren } from "@/types/category";
import type { Course, CourseListItem } from "@/types/course";
import type { InstructorProfile } from "@/types/instructor";
import type { PageReviewResponse } from "@/types/review";

export function useParentCategoriesQuery() {
  return useQuery({
    queryKey: catalogKeys.parentCategories(),
    queryFn: async () => {
      const response = await axiosClient.get<CategoryWithChildren[]>(
        "/category/parents"
      );
      return response.data;
    },
  });
}

export function useCategoryByNameQuery(catName?: string) {
  return useQuery({
    queryKey: catalogKeys.categoryByName(catName ?? ""),
    queryFn: async () => {
      const response = await axiosClient.get<CategoryWithChildren>(
        `/category/name/${encodeURIComponent(catName ?? "")}`
      );
      return response.data;
    },
    enabled: Boolean(catName),
  });
}

export function useCoursesByCategoryQuery(catId: number) {
  return useQuery({
    queryKey: catalogKeys.coursesByCategory(catId),
    queryFn: async () => {
      const response = await axiosClient.get<CourseListItem[]>(
        `/courses/category/${catId}`
      );
      return response.data;
    },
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
      const url = queryString
        ? `/courses/search?${queryString}`
        : "/courses/search";
      const response = await axiosClient.get<CourseListItem[]>(url);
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
      lastPage.pageNum + 1 < lastPage.totalPages
        ? lastPage.pageNum + 1
        : undefined,
  });
}

export function useInstructorProfileQuery(instructorId: number) {
  return useQuery({
    queryKey: catalogKeys.instructor(instructorId),
    queryFn: async () => {
      const response = await axiosClient.get<InstructorProfile>(
        `/users/${instructorId}`
      );
      return response.data;
    },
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

export function useCartItemsQuery(enabled: boolean) {
  return useQuery({
    queryKey: catalogKeys.carts(),
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
    enabled,
  });
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: number) => {
      const response = await axiosClient.post<CartItem>(
        `/carts/add-to-cart/course/${courseId}`
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: catalogKeys.carts() });
      toast.success("Added to cart.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to add course to cart."));
    },
  });
}

export function useEnrollFreeCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: number) => {
      await axiosClient.post("/learning-course", null, {
        params: { courseId },
      });
    },
    onSuccess: (_data, courseId) => {
      void queryClient.invalidateQueries({ queryKey: catalogKeys.myLearning() });
      void queryClient.invalidateQueries({
        queryKey: catalogKeys.courseDetail(courseId),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to enroll in this course."));
    },
  });
}

export function useApplyCouponMutation() {
  return useMutation({
    mutationFn: async (code: string) => {
      const response = await axiosClient.get<Coupon>(
        `/coupons/code/${encodeURIComponent(code)}`
      );
      return response.data;
    },
  });
}
