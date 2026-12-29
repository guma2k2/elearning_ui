"use client";

import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { useCheckoutCourseQuery } from "@/features/commerce/api/commerceApi";
import { CheckoutContent } from "@/features/commerce/components/CheckoutContent";
import { CommercePage } from "@/features/commerce/components/CommercePage";
import { TotalLayoutSkeleton } from "@/features/commerce/components/TotalLayoutSkeleton";
import { useAddressCoupon } from "@/features/commerce/hooks/useAddressCoupon";
import type { PayableCourse } from "@/features/commerce/totals";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useHasMounted } from "@/hooks/useHasMounted";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";

interface CheckoutViewProps {
  /** Buys only this course. Without it, the courses of the cart. */
  courseId?: number;
}

export function CheckoutView({ courseId }: CheckoutViewProps) {
  const { cart, checkout, coursePage } = useMessages();
  const isFromCart = courseId === undefined;
  const hasMounted = useHasMounted();
  const courseQuery = useCheckoutCourseQuery(courseId);
  const cartQuery = useCartQuery({
    enabled: isFromCart,
    refetchOnMount: "always",
  });
  const addressCoupon = useAddressCoupon();

  const itemsQuery = isFromCart ? cartQuery : courseQuery;
  const isCourseMissing =
    getApiErrorCode(courseQuery.error) === API_ERROR_CODES.COURSE_NOT_FOUND;

  const getCourses = (): PayableCourse[] => {
    if (!isFromCart) {
      return courseQuery.data && !isCourseMissing ? [courseQuery.data] : [];
    }
    return (cartQuery.data ?? [])
      .filter((item) => !item.buyLater && item.availability === "AVAILABLE")
      .map((item) => item.course);
  };

  const renderContent = () => {
    if (!hasMounted || itemsQuery.isPending || addressCoupon.isLoading) {
      return <TotalLayoutSkeleton />;
    }
    if (itemsQuery.isLoadingError && !isCourseMissing) {
      return (
        <LoadErrorAlert
          title={isFromCart ? cart.loadFailed : coursePage.loadFailed}
          onRetry={itemsQuery.refetch}
        />
      );
    }
    return (
      <CheckoutContent
        courses={getCourses()}
        isFromCart={isFromCart}
        addressCoupon={addressCoupon}
      />
    );
  };

  return <CommercePage title={checkout.title}>{renderContent()}</CommercePage>;
}
