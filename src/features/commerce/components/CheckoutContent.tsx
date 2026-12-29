"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, ShoppingCart } from "lucide-react";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyPanel } from "@/components/EmptyPanel";
import { PaymentMethodPicker } from "@/features/commerce/components/PaymentMethodPicker";
import {
  TotalBar,
  TotalPanel,
} from "@/features/commerce/components/TotalPanel";
import { TotalChangedDialog } from "@/features/commerce/components/TotalChangedDialog";
import type { useAddressCoupon } from "@/features/commerce/hooks/useAddressCoupon";
import {
  useCheckout,
  type CheckoutNotice,
} from "@/features/commerce/hooks/useCheckout";
import {
  getFinalPrice,
  getTotals,
  type PayableCourse,
} from "@/features/commerce/totals";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { PaymentMethod } from "@/types/payment";
import { ROUTES, cartRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

interface NoticeAlertProps {
  notice: CheckoutNotice;
  isFromCart: boolean;
}

function NoticeAlert({ notice, isFromCart }: NoticeAlertProps) {
  const { apiErrors, checkout } = useMessages();

  if (notice.type === "refused") {
    return (
      <Alert variant="destructive" title={checkout.notPlaced}>
        {getApiErrorMessage(notice.error, checkout.orderFailed, apiErrors)}
        {notice.removedCoupon &&
          ` ${checkout.couponRemoved(notice.removedCoupon)}`}
      </Alert>
    );
  }

  return (
    <Alert title={checkout.nothingPaid}>
      {notice.reason ??
        (isFromCart ? checkout.currentCartPrices : checkout.currentPrices)}
    </Alert>
  );
}

interface CheckoutContentProps {
  courses: PayableCourse[];
  isFromCart: boolean;
  addressCoupon: ReturnType<typeof useAddressCoupon>;
}

export function CheckoutContent({
  courses,
  isFromCart,
  addressCoupon,
}: CheckoutContentProps) {
  const messages = useMessages();
  const { checkout: texts } = messages;
  const { code, coupon, refused, setCoupon } = addressCoupon;
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("VNPAY");
  const checkout = useCheckout({
    courses,
    coupon,
    isFromCart,
    paymentMethod,
    removeCoupon: () => setCoupon(null),
  });
  const totals = getTotals(courses, coupon);
  const isFree = totals.total === 0;
  const payLabel = isFree
    ? texts.completeOrder
    : texts.pay(formatCurrency(totals.total));

  // An order without payment empties the cart before the next page opens.
  if (courses.length === 0 && !checkout.isBusy) {
    return (
      <EmptyPanel
        icon={ShoppingCart}
        title={texts.nothingTitle}
        text={texts.nothingText}
      >
        <Button size="lg" asChild>
          {isFromCart ? (
            <Link href={cartRoute(code)}>{texts.backToCart}</Link>
          ) : (
            <Link href={ROUTES.COURSES_SEARCH}>
              {messages.common.findCourse}
            </Link>
          )}
        </Button>
      </EmptyPanel>
    );
  }

  return (
    <>
      {checkout.notice && (
        <NoticeAlert notice={checkout.notice} isFromCart={isFromCart} />
      )}

      <div className="grid gap-8 max-lg:**:scroll-mb-24 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="flex min-w-0 flex-col gap-10">
          {!isFree && (
            <section>
              <h2 id="payment-method" className="text-lg font-semibold">
                {texts.payment}
              </h2>
              <p className="pb-4 pt-1 text-muted-foreground">
                {texts.timeLimit}
              </p>
              <PaymentMethodPicker
                labelId="payment-method"
                value={paymentMethod}
                onChange={setPaymentMethod}
                disabled={checkout.isBusy}
              />
            </section>
          )}

          <section>
            <h2 className="text-lg font-semibold">
              {messages.course.courses(courses.length)}
            </h2>
            <ul className="divide-y">
              {courses.map((course) => (
                <li
                  key={course.id}
                  className="grid grid-cols-[80px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-1 py-3.5 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
                >
                  <span className="relative aspect-video overflow-hidden rounded-md bg-muted">
                    <CourseImage course={course} sizes="96px" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h3 className="break-words font-semibold">
                      {course.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {course.createdBy}
                    </p>
                  </div>
                  <p className="col-start-2 flex items-baseline gap-2 text-base tabular-nums sm:col-start-auto sm:flex-col sm:items-end sm:gap-0.5">
                    <Price
                      amount={getFinalPrice(course, coupon)}
                      originalAmount={course.price}
                      className="font-semibold"
                    />
                  </p>
                </li>
              ))}
            </ul>
            {isFromCart && (
              <Button variant="link" className="h-11 px-0" asChild>
                <Link href={cartRoute(code)}>{texts.changeCart}</Link>
              </Button>
            )}
          </section>
        </div>

        <aside aria-label={messages.totals.total}>
          <TotalPanel totals={totals} couponCode={coupon?.code}>
            {refused && (
              <p role="alert" className="text-destructive">
                {refused.code}: {refused.reason} {texts.couponNotCounted}
              </p>
            )}
            <Button
              type="button"
              size="lg"
              className="max-lg:hidden"
              onClick={checkout.placeOrder}
              disabled={checkout.isBusy}
            >
              {checkout.isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {checkout.isCompleting ? texts.completing : payLabel}
            </Button>
          </TotalPanel>
        </aside>
      </div>

      <TotalBar total={totals.total}>
        <Button
          type="button"
          size="lg"
          onClick={checkout.placeOrder}
          disabled={checkout.isBusy}
        >
          {checkout.isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
          {isFree ? texts.completeOrder : texts.payNow}
        </Button>
      </TotalBar>

      {checkout.totalChange && (
        <TotalChangedDialog
          totalChange={checkout.totalChange}
          isPaying={checkout.isOpeningPayment}
          onConfirm={checkout.confirmTotalChange}
          onDecline={checkout.declineTotalChange}
        />
      )}
    </>
  );
}
