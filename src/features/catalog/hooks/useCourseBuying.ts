"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAddToCartMutation,
  useEnrollFreeCourseMutation,
  useMyLearningPreviewQuery,
} from "@/features/catalog/api/catalogApi";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import type { Coupon } from "@/types/cart";
import type { Course } from "@/types/course";
import {
  ROUTES,
  courseCheckoutRoute,
  courseDetailRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { applyCoupon } from "@/utils/price";

type BuyingState =
  | "pending"
  | "failed"
  /** Admins and instructors, because the API refuses them to buy. */
  | "staff"
  | "owned"
  | "free"
  | "inCart"
  | "buyable";

/** Shared by the buy box and the bar on phones, so that both always show the same. */
export function useCourseBuying(course: Course) {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isStudent = useIsStudent();
  const cartQuery = useCartQuery({ enabled: isStudent });
  const learningQuery = useMyLearningPreviewQuery(isStudent);
  const addToCartMutation = useAddToCartMutation();
  const enrollMutation = useEnrollFreeCourseMutation();
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const isThisCourse = (item: { course: { id: number } }) =>
    item.course.id === course.id;

  const getState = (): BuyingState => {
    if (!isHydrated) return "pending";
    if (isAuthenticated && !isStudent) return "staff";
    if (isStudent) {
      if (learningQuery.isPending) return "pending";
      if (learningQuery.isLoadingError) return "failed";
      if (learningQuery.data.some(isThisCourse)) return "owned";
    }
    if (course.free) return "free";
    if (isStudent) {
      if (cartQuery.isPending) return "pending";
      if (cartQuery.isLoadingError) return "failed";
      if (cartQuery.data.some(isThisCourse)) return "inCart";
    }
    return "buyable";
  };

  /** Visitors sign in first and come back to this page. */
  const asStudent = (action: () => void) => () => {
    if (isAuthenticated) {
      action();
      return;
    }
    router.push(
      `${ROUTES.LOGIN}?redirect=${encodeURIComponent(courseDetailRoute(course.id))}`
    );
  };

  return {
    state: getState(),
    price: applyCoupon(course.discountedPrice, coupon?.discountPercent ?? 0),
    coupon,
    setCoupon,
    isSaving: addToCartMutation.isPending || enrollMutation.isPending,
    addToCart: asStudent(() => addToCartMutation.mutate(course.id)),
    enroll: asStudent(() =>
      enrollMutation.mutate(course.id, {
        onSuccess: () => router.push(courseLearningRoute(course.slug)),
      })
    ),
    buyNow: asStudent(() =>
      router.push(courseCheckoutRoute(course.id, coupon?.code))
    ),
    retry: () => {
      if (learningQuery.isLoadingError) void learningQuery.refetch();
      if (cartQuery.isLoadingError) void cartQuery.refetch();
    },
  };
}

export type CourseBuying = ReturnType<typeof useCourseBuying>;
