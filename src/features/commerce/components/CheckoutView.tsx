"use client";

import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { FormSelect } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCartsQuery,
  useCheckoutCourseQuery,
  useCreateOrderAndPayMutation,
} from "@/features/commerce/api/commerceApi";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/features/commerce/schemas/commerceSchemas";
import { BANK_OPTIONS } from "@/utils/bankData";
import { ROUTES } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

interface CheckoutViewProps {
  courseId?: number;
  discountPercent?: number;
  couponCode?: string;
}

interface CheckoutLineItem {
  id: number;
  title: string;
  image: string;
  price: number;
}

export function CheckoutView({
  courseId,
  discountPercent,
  couponCode,
}: CheckoutViewProps) {
  const isSingleCourse = courseId !== undefined;
  const courseQuery = useCheckoutCourseQuery(courseId);
  const cartsQuery = useCartsQuery();
  const payMutation = useCreateOrderAndPayMutation();

  const { control, handleSubmit } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { bankCode: "NCB" },
  });

  const isLoading = isSingleCourse
    ? courseQuery.isLoading
    : cartsQuery.isLoading;

  if (isLoading) {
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

  const activeCartItems = (cartsQuery.data ?? []).filter(
    (item) => !item.buyLater
  );
  const lineItems: CheckoutLineItem[] = isSingleCourse
    ? courseQuery.data
      ? [
          {
            id: courseQuery.data.id,
            title: courseQuery.data.title,
            image: courseQuery.data.image || "/images/banner-udemy.jpg",
            price: courseQuery.data.price,
          },
        ]
      : []
    : activeCartItems.map((item) => ({
          id: item.course.id,
          title: item.course.title,
          image: item.course.image || "/images/banner-udemy.jpg",
          price: item.course.price,
        }));
  const clearsOtherCartItems =
    isSingleCourse &&
    activeCartItems.some((item) => item.course.id !== courseId);

  if (lineItems.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">
          Add a course to your cart or select a course before checking out.
        </p>
        <Button asChild>
          <Link href={ROUTES.COURSES_SEARCH}>Browse courses</Link>
        </Button>
      </div>
    );
  }

  const subtotal = lineItems.reduce((sum, item) => sum + item.price, 0);
  const validDiscount =
    discountPercent !== undefined &&
    Number.isFinite(discountPercent) &&
    discountPercent > 0 &&
    discountPercent <= 100
      ? discountPercent
      : 0;
  const discountAmount = Math.round((subtotal * validDiscount) / 100);
  const total = Math.max(0, subtotal - discountAmount);

  const onSubmit = (values: CheckoutFormValues) => {
    const orderDetails = lineItems.map((item) => ({ courseId: item.id }));

    payMutation.mutate(
      {
        orderPost: couponCode
          ? { couponCode, orderDetails }
          : { orderDetails },
        bankCode: values.bankCode,
      },
      {
        onSuccess: (paymentUrl) => {
          window.location.assign(paymentUrl);
        },
      }
    );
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
              <CardTitle className="text-lg">Payment Method (VNPay)</CardTitle>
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
              <CardTitle className="text-lg">Order Details</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {lineItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md border bg-muted">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatCurrency(item.price)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {validDiscount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>
                      Coupon {couponCode ? `(${couponCode})` : ""} (-
                      {validDiscount}%)
                    </span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {clearsOtherCartItems && (
                <p className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                  Placing this order also removes the other courses from your
                  cart. Use &quot;Save for later&quot; in the cart to keep them.
                </p>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={payMutation.isPending}
              >
                {payMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Complete payment
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secured by VNPay
              </p>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  );
}
