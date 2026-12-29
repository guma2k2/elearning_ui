"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { CouponForm } from "@/components/CouponForm";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { CartItemRow } from "@/features/commerce/components/CartItemRow";
import { useCartQuery } from "@/hooks/useCartQuery";
import type { Coupon } from "@/types/cart";
import { ROUTES, cartCheckoutRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";
import { applyCoupon } from "@/utils/price";

export function CartView() {
  const router = useRouter();
  const cartsQuery = useCartQuery({
    enabled: true,
    refetchOnMount: "always",
  });
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  if (cartsQuery.isPending) {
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

  if (cartsQuery.isLoadingError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">Shopping cart</h1>
        <LoadErrorAlert
          title="Unable to load your cart."
          onRetry={cartsQuery.refetch}
        />
      </div>
    );
  }

  const allItems = cartsQuery.data;
  const activeItems = allItems.filter((item) => !item.buyLater);
  const savedItems = allItems.filter((item) => item.buyLater);

  const availableItems = activeItems.filter(
    (item) => item.availability === "AVAILABLE"
  );
  const subtotal = availableItems.reduce(
    (sum, item) => sum + item.course.discountedPrice,
    0
  );
  const total = availableItems.reduce(
    (sum, item) =>
      sum +
      applyCoupon(item.course.discountedPrice, coupon?.discountPercent ?? 0),
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Shopping cart</h1>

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
                {activeItems.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>

          {savedItems.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Saved for later</h2>
              <div className="divide-y rounded-xl border bg-card px-4">
                {savedItems.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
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
                  {formatCurrency(total)}
                </p>
                {coupon && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground line-through">
                      {formatCurrency(subtotal)}
                    </span>
                    <Badge variant="secondary">
                      {coupon.discountPercent}% off
                    </Badge>
                  </div>
                )}
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => router.push(cartCheckoutRoute(coupon?.code))}
                disabled={availableItems.length === 0}
              >
                Checkout
              </Button>

              <div className="space-y-3 border-t pt-4">
                <h3 className="text-sm font-semibold">Promotions</h3>

                <CouponForm coupon={coupon} onChange={setCoupon} />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
