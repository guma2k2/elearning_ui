"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { CouponForm } from "@/components/CouponForm";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CartItemRow } from "@/features/commerce/components/CartItemRow";
import { CommercePage } from "@/features/commerce/components/CommercePage";
import { EmptyPanel } from "@/features/commerce/components/EmptyPanel";
import { TotalLayoutSkeleton } from "@/features/commerce/components/TotalLayoutSkeleton";
import {
  TotalBar,
  TotalPanel,
} from "@/features/commerce/components/TotalPanel";
import { useAddressCoupon } from "@/features/commerce/hooks/useAddressCoupon";
import { getTotals } from "@/features/commerce/totals";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useHasMounted } from "@/hooks/useHasMounted";
import { useMessages } from "@/i18n/LanguageProvider";
import { useOrderRefusalStore } from "@/store/orderRefusalStore";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem } from "@/types/cart";
import { ROUTES, cartCheckoutRoute } from "@/utils/constants";

/** Shows once why the checkout sent the student back. */
function OrderRefusedAlert() {
  const { apiErrors, checkout } = useMessages();
  const [refusal] = useState(() => useOrderRefusalStore.getState().refusal);

  useEffect(() => useOrderRefusalStore.getState().setRefusal(null), []);

  if (!refusal) return null;

  return (
    <Alert variant="destructive" title={checkout.notPlaced}>
      {getApiErrorMessage(refusal.error, checkout.orderFailed, apiErrors)}
      {refusal.removedCoupon &&
        ` ${checkout.couponRemoved(refusal.removedCoupon)}`}
    </Alert>
  );
}

function CartRows({ items }: { items: CartItem[] }) {
  return (
    <ul className="divide-y">
      {items.map((item) => (
        <CartItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

interface CartContentProps {
  items: CartItem[];
  addressCoupon: ReturnType<typeof useAddressCoupon>;
}

function CartContent({ items, addressCoupon }: CartContentProps) {
  const messages = useMessages();
  const { cart } = messages;
  const { coupon, refused, setCoupon } = addressCoupon;

  const active = items.filter((item) => !item.buyLater);
  const payable = active.filter((item) => item.availability === "AVAILABLE");
  const blocked = active.filter((item) => item.availability !== "AVAILABLE");
  const saved = items.filter((item) => item.buyLater);
  const totals = getTotals(
    payable.map((item) => item.course),
    coupon
  );
  const checkoutRoute = cartCheckoutRoute(coupon?.code);

  return (
    <>
      <div className="grid gap-8 max-lg:**:scroll-mb-24 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="flex min-w-0 flex-col gap-10">
          <section>
            <h2 className="text-lg font-semibold">
              {cart.toPayFor(payable.length)}
            </h2>
            {payable.length > 0 ? (
              <CartRows items={payable} />
            ) : (
              <p className="py-5 text-muted-foreground">
                {cart.nothingToPayFor}
              </p>
            )}
          </section>

          {blocked.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">{cart.blocked}</h2>
              <p className="pt-1 text-muted-foreground">{cart.blockedHint}</p>
              <CartRows items={blocked} />
            </section>
          )}

          {saved.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">{cart.saved}</h2>
              <CartRows items={saved} />
            </section>
          )}
        </div>

        {payable.length > 0 && (
          <aside aria-label={messages.totals.total}>
            <TotalPanel totals={totals} couponCode={coupon?.code}>
              <Button size="lg" className="max-lg:hidden" asChild>
                <Link href={checkoutRoute}>{cart.goToCheckout}</Link>
              </Button>
              <div className="border-t pt-5">
                <CouponForm
                  key={refused?.code}
                  coupon={coupon ?? null}
                  onChange={setCoupon}
                  refused={refused}
                />
              </div>
            </TotalPanel>
          </aside>
        )}
      </div>

      {payable.length > 0 && (
        <TotalBar total={totals.total}>
          <Button size="lg" asChild>
            <Link href={checkoutRoute}>{cart.goToCheckout}</Link>
          </Button>
        </TotalBar>
      )}
    </>
  );
}

export function CartView() {
  const { cart, common } = useMessages();
  const hasMounted = useHasMounted();
  const cartQuery = useCartQuery({ enabled: true, refetchOnMount: "always" });
  const addressCoupon = useAddressCoupon();

  if (!hasMounted || cartQuery.isPending || addressCoupon.isLoading) {
    return (
      <CommercePage title={cart.title}>
        <TotalLayoutSkeleton />
      </CommercePage>
    );
  }

  return (
    <CommercePage title={cart.title}>
      <OrderRefusedAlert />
      {cartQuery.isLoadingError ? (
        <LoadErrorAlert title={cart.loadFailed} onRetry={cartQuery.refetch} />
      ) : cartQuery.data.length === 0 ? (
        <EmptyPanel
          icon={ShoppingCart}
          title={cart.emptyTitle}
          text={cart.emptyText}
        >
          <Button size="lg" asChild>
            <Link href={ROUTES.COURSES_SEARCH}>{common.findCourse}</Link>
          </Button>
        </EmptyPanel>
      ) : (
        <CartContent items={cartQuery.data} addressCoupon={addressCoupon} />
      )}
    </CommercePage>
  );
}
