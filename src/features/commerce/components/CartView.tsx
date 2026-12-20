"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Bookmark,
  Loader2,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { FormInput } from "@/components/Form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import {
  useApplyCouponMutation,
  useCartsQuery,
  useDeleteCartMutation,
  useToggleBuyLaterMutation,
} from "@/features/commerce/api/commerceApi";
import {
  cartCouponSchema,
  type CartCouponFormValues,
} from "@/features/commerce/schemas/commerceSchemas";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem, Coupon } from "@/types/cart";
import { ROUTES, courseDetailRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

function getEffectiveCoursePrice(item: CartItem): number {
  const { price, discountedPrice } = item.course;
  return discountedPrice > 0 && discountedPrice < price ? discountedPrice : price;
}

export function CartView() {
  const router = useRouter();
  const cartsQuery = useCartsQuery();
  const deleteMutation = useDeleteCartMutation();
  const toggleBuyLaterMutation = useToggleBuyLaterMutation();
  const applyCouponMutation = useApplyCouponMutation();

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const { control, handleSubmit, reset } = useForm<CartCouponFormValues>({
    resolver: zodResolver(cartCouponSchema),
    defaultValues: { code: "" },
  });

  if (cartsQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-48" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="divide-y rounded-xl border bg-card px-4 lg:col-span-2">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="flex flex-col gap-4 py-4 sm:flex-row">
                <Skeleton className="aspect-video w-full shrink-0 rounded-lg sm:w-40" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3.5 w-28" />
                  <div className="mt-2 flex gap-2">
                    <Skeleton className="h-7 w-20 rounded-md" />
                    <Skeleton className="h-7 w-24 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-5 w-20 shrink-0" />
              </div>
            ))}
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-11 w-full rounded-md" />
              <div className="space-y-2 border-t pt-4">
                <Skeleton className="h-4 w-24" />
                <div className="flex gap-2">
                  <Skeleton className="h-10 flex-1 rounded-md" />
                  <Skeleton className="h-10 w-20 rounded-md" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const allItems = cartsQuery.data ?? [];
  const activeItems = allItems.filter((item) => !item.buyLater);
  const savedItems = allItems.filter((item) => item.buyLater);

  const subtotal = activeItems.reduce(
    (sum, item) => sum + getEffectiveCoursePrice(item),
    0
  );
  const finalTotal = appliedCoupon
    ? Math.max(
        0,
        Math.round(subtotal * (1 - appliedCoupon.discountPercent / 100))
      )
    : subtotal;

  const onApplyCoupon = (values: CartCouponFormValues) => {
    setCouponError(null);
    applyCouponMutation.mutate(values.code, {
      onSuccess: (coupon) => {
        setAppliedCoupon(coupon);
        reset({ code: "" });
      },
      onError: (error) => {
        setCouponError(getApiErrorMessage(error, "Invalid or expired coupon."));
      },
    });
  };

  const handleCheckout = () => {
    const base = `${ROUTES.PAYMENT}/checkout`;
    if (appliedCoupon) {
      router.push(
        `${base}?discountPercent=${appliedCoupon.discountPercent}&couponCode=${encodeURIComponent(appliedCoupon.code)}`
      );
      return;
    }
    router.push(base);
  };

  const renderCartRow = (item: CartItem) => {
    const effectivePrice = getEffectiveCoursePrice(item);
    const hasDiscount = effectivePrice < item.course.price;
    const imageSrc = item.course.image || "/images/banner-udemy.jpg";

    return (
      <div
        key={item.id}
        className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start"
      >
        <Link
          href={courseDetailRoute(item.course.id)}
          className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-40"
        >
          <Image
            src={imageSrc}
            alt={item.course.title}
            fill
            sizes="(max-width: 640px) 100vw, 160px"
            className="object-cover"
          />
        </Link>

        <div className="flex flex-1 flex-col gap-1">
          <Link
            href={courseDetailRoute(item.course.id)}
            className="font-semibold hover:text-primary"
          >
            {item.course.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {item.course.createdBy}
          </p>
          <StarRating
            rating={item.course.averageRating}
            count={item.course.ratingCount}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs text-destructive hover:text-destructive"
              onClick={() => deleteMutation.mutate(item.id)}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs"
              onClick={() => toggleBuyLaterMutation.mutate(item.id)}
              disabled={toggleBuyLaterMutation.isPending}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {item.buyLater ? "Move to cart" : "Save for later"}
            </Button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
          {item.course.free ? (
            <Badge>Free</Badge>
          ) : (
            <>
              <span className="font-bold text-primary">
                {formatCurrency(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(item.course.price)}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">
              {activeItems.length} course{activeItems.length === 1 ? "" : "s"}{" "}
              in cart
            </p>

            {activeItems.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
                <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                <p className="font-medium">Your cart is empty</p>
                <Button asChild>
                  <Link href={ROUTES.COURSES_SEARCH}>Browse courses</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y rounded-xl border bg-card px-4">
                {activeItems.map(renderCartRow)}
              </div>
            )}
          </section>

          {savedItems.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Saved for later</h2>
              <div className="divide-y rounded-xl border bg-card px-4">
                {savedItems.map(renderCartRow)}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="space-y-5 p-6">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Total
                </p>
                <p className="text-3xl font-bold">
                  {formatCurrency(finalTotal)}
                </p>
                {appliedCoupon && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground line-through">
                      {formatCurrency(subtotal)}
                    </span>
                    <Badge variant="secondary">
                      {appliedCoupon.discountPercent}% off
                    </Badge>
                  </div>
                )}
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleCheckout}
                disabled={activeItems.length === 0}
              >
                Checkout
              </Button>

              <div className="space-y-3 border-t pt-4">
                <h3 className="text-sm font-semibold">Promotions</h3>

                {appliedCoupon && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      <span>
                        <strong>{appliedCoupon.code}</strong> applied (
                        {appliedCoupon.discountPercent}% off)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-muted-foreground hover:text-foreground"
                      aria-label="Remove coupon"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(onApplyCoupon)}
                  className="flex items-start gap-2"
                  noValidate
                >
                  <div className="flex-1">
                    <FieldGroup className="gap-0">
                      <FormInput
                        control={control}
                        name="code"
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        disabled={Boolean(appliedCoupon)}
                      />
                    </FieldGroup>
                  </div>
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={
                      Boolean(appliedCoupon) || applyCouponMutation.isPending
                    }
                  >
                    {applyCouponMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Apply
                  </Button>
                </form>

                {couponError && (
                  <p className="text-xs text-destructive">{couponError}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
