"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CourseImage } from "@/components/CourseImage";
import { FormSelect } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Price } from "@/components/Price";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCheckoutCourseQuery,
  useCouponQuery,
} from "@/features/commerce/api/commerceApi";
import { CheckoutSummary } from "@/features/commerce/components/CheckoutSummary";
import { TotalChangedDialog } from "@/features/commerce/components/TotalChangedDialog";
import { useCheckout } from "@/features/commerce/hooks/useCheckout";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/features/commerce/schemas/commerceSchemas";
import { useCartQuery } from "@/hooks/useCartQuery";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { BANK_OPTIONS } from "@/utils/bankData";
import { ROUTES } from "@/utils/constants";
import { applyCoupon } from "@/utils/price";

interface CheckoutViewProps {
  courseId?: number;
  couponCode?: string;
}

export function CheckoutView({ courseId, couponCode }: CheckoutViewProps) {
  const isSingleCourse = courseId !== undefined;
  const courseQuery = useCheckoutCourseQuery(courseId);
  const cartsQuery = useCartQuery({
    enabled: !isSingleCourse,
    refetchOnMount: "always",
  });
  const couponQuery = useCouponQuery(couponCode);
  const checkout = useCheckout();

  const { control, handleSubmit } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { bankCode: "NCB" },
  });

  const itemsQuery = isSingleCourse ? courseQuery : cartsQuery;
  const isCourseMissing =
    getApiErrorCode(courseQuery.error) === API_ERROR_CODES.COURSE_NOT_FOUND;

  if (itemsQuery.isPending || couponQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-40" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent className="space-y-3 p-6">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-10 w-full rounded-md" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="divide-y p-6">
                {[1, 2].map((idx) => (
                  <div key={idx} className="flex items-center gap-4 py-3">
                    <Skeleton className="h-14 w-24 shrink-0 rounded-md" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-20 shrink-0" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-11 w-full rounded-md" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (itemsQuery.isLoadingError && !isCourseMissing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>
        <LoadErrorAlert
          title={
            isSingleCourse
              ? "Unable to load this course."
              : "Unable to load your cart."
          }
          onRetry={itemsQuery.refetch}
        />
      </div>
    );
  }

  const lineItems = isSingleCourse
    ? courseQuery.data && !isCourseMissing
      ? [courseQuery.data]
      : []
    : (cartsQuery.data ?? [])
        .filter((item) => !item.buyLater && item.availability === "AVAILABLE")
        .map((item) => item.course);

  if (lineItems.length === 0 && !checkout.isBusy) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">
          {isCourseMissing
            ? getApiErrorMessage(courseQuery.error)
            : "Add a course to your cart or select a course before checking out."}
        </p>
        <Button asChild>
          <Link href={ROUTES.COURSES_SEARCH}>Browse courses</Link>
        </Button>
      </div>
    );
  }

  const coupon = couponQuery.data;
  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.discountedPrice,
    0
  );
  const total = lineItems.reduce(
    (sum, item) =>
      sum + applyCoupon(item.discountedPrice, coupon?.discountPercent ?? 0),
    0
  );

  const onSubmit = ({ bankCode }: CheckoutFormValues) => {
    checkout.placeOrder({
      orderPost: {
        orderDetails: lineItems.map((item) => ({ courseId: item.id })),
        ...(coupon && { couponCode: coupon.code }),
      },
      bankCode,
      shownTotal: total,
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-8 lg:grid-cols-3"
        noValidate
      >
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment method (VNPay)</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-4">
                <FormSelect
                  control={control}
                  name="bankCode"
                  label="Select bank or payment method"
                  options={BANK_OPTIONS}
                />
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order details</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {lineItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md border bg-muted">
                    <CourseImage
                      course={item}
                      sizes="96px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <Price
                      amount={item.discountedPrice}
                      originalAmount={item.price}
                      className="text-sm font-semibold"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <CheckoutSummary
            subtotal={subtotal}
            total={total}
            coupon={coupon}
            couponError={
              couponQuery.isError && !coupon
                ? getApiErrorMessage(
                    couponQuery.error,
                    "This coupon could not be checked."
                  )
                : undefined
            }
            isBusy={checkout.isBusy}
            isCompleting={checkout.isCompleting}
          />
        </aside>
      </form>

      {checkout.totalChange && (
        <TotalChangedDialog
          totalChange={checkout.totalChange}
          isPaying={checkout.isOpeningVnPay}
          onConfirm={checkout.confirmTotalChange}
          onCancel={checkout.cancelTotalChange}
        />
      )}
    </div>
  );
}
