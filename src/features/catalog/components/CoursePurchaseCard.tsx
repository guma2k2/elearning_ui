"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Clock, Loader2, PlayCircle, Video } from "lucide-react";
import { CouponForm } from "@/components/CouponForm";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  useAddToCartMutation,
  useEnrollFreeCourseMutation,
  useMyLearningPreviewQuery,
} from "@/features/catalog/api/catalogApi";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import type { Coupon } from "@/types/cart";
import type { Course } from "@/types/course";
import {
  ROUTES,
  courseCheckoutRoute,
  courseDetailRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { formatTotalDuration } from "@/utils/format";
import { applyCoupon } from "@/utils/price";

interface CoursePurchaseCardProps {
  course: Course;
}

export function CoursePurchaseCard({ course }: CoursePurchaseCardProps) {
  const router = useRouter();
  const { durationUnits } = useMessages().course;
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isStudent = useIsStudent();
  const cartQuery = useCartQuery({ enabled: isStudent });
  const myLearningQuery = useMyLearningPreviewQuery(isStudent);
  const addToCartMutation = useAddToCartMutation();
  const enrollFreeMutation = useEnrollFreeCourseMutation();
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const isInCart =
    isStudent &&
    cartQuery.data?.some((item) => item.course.id === course.id);
  const isEnrolled =
    isStudent &&
    myLearningQuery.data?.some((item) => item.course.id === course.id);

  const redirectToLogin = () => {
    router.push(
      `${ROUTES.LOGIN}?redirect=${encodeURIComponent(courseDetailRoute(course.id))}`
    );
  };

  const handleEnrollFree = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    enrollFreeMutation.mutate(course.id, {
      onSuccess: () => {
        router.push(courseLearningRoute(course.slug));
      },
    });
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    addToCartMutation.mutate(course.id);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    router.push(courseCheckoutRoute(course.id, coupon?.code));
  };

  return (
    <Card className="sticky top-20 overflow-hidden shadow-md">
      <div className="relative aspect-video w-full bg-muted">
        <CourseImage
          course={course}
          sizes="(max-width: 1024px) 100vw, 33vw"
          priority
        />
      </div>

      <CardContent className="space-y-5 p-6">
        <div className="flex flex-wrap items-baseline gap-2">
          {course.free ? (
            <span className="text-2xl font-bold text-primary">Free</span>
          ) : (
            <Price
              amount={applyCoupon(
                course.discountedPrice,
                coupon?.discountPercent ?? 0
              )}
              originalAmount={course.price}
              className="text-2xl font-bold"
            />
          )}
        </div>

        <div className="space-y-2.5">
          {isEnrolled ? (
            <Button className="w-full" size="lg" asChild>
              <Link href={courseLearningRoute(course.slug)}>
                <PlayCircle className="h-4 w-4" />
                Go to course
              </Link>
            </Button>
          ) : course.free ? (
            <Button
              className="w-full"
              size="lg"
              onClick={handleEnrollFree}
              disabled={enrollFreeMutation.isPending}
            >
              {enrollFreeMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Enroll for free
            </Button>
          ) : (
            <>
              {isInCart ? (
                <Button className="w-full" size="lg" asChild>
                  <Link href={ROUTES.CART}>Go to cart</Link>
                </Button>
              ) : (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending}
                >
                  {addToCartMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Add to cart
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                onClick={handleBuyNow}
              >
                Buy now
              </Button>
            </>
          )}
        </div>

        <div className="space-y-2 border-t pt-4 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">
            This course includes:
          </p>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>
              {formatTotalDuration(course.totalDurationCourse, durationUnits)}{" "}
              on-demand video
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4" />
            <span>{course.totalLectureCourse} lectures</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            <span>Certificate of completion</span>
          </div>
        </div>

        {!course.free && !isEnrolled && (
          <div className="space-y-3 border-t pt-4">
            <CouponForm coupon={coupon} onChange={setCoupon} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
