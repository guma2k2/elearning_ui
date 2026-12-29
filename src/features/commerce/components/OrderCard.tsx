"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PayOrderDialog } from "@/features/commerce/components/PayOrderDialog";
import { getOrderKind } from "@/features/commerce/orderKind";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Order, OrderDetail } from "@/types/order";
import { NO_COUPON, ORDER_STATUS, courseDetailRoute } from "@/utils/constants";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format";

function OrderCourseRow({ detail }: { detail: OrderDetail }) {
  const { course } = detail;

  return (
    <li className="grid grid-cols-[80px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-1 py-3.5 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
      <span className="relative aspect-video overflow-hidden rounded-md bg-muted">
        <CourseImage course={course} sizes="96px" />
      </span>
      <h3 className="min-w-0 break-words font-semibold">
        <Link
          href={courseDetailRoute(course.id)}
          className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {course.title}
        </Link>
      </h3>
      <p className="col-start-2 flex items-baseline gap-2 text-base tabular-nums sm:col-start-auto sm:flex-col sm:items-end sm:gap-0.5">
        <Price
          amount={detail.finalPrice}
          originalAmount={detail.price}
          className="font-semibold"
        />
      </p>
    </li>
  );
}

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const messages = useMessages();
  const { orders } = messages;
  const { formatDateTime } = useDateFormat();
  const detailsId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const { orderDetails } = order;
  const { tab, badge, variant } = getOrderKind(order);
  const Chevron = isOpen ? ChevronUp : ChevronDown;
  const isUnpaid = order.status === ORDER_STATUS.PENDING;
  const note = isUnpaid
    ? orders.pendingNote
    : order.failureCode && orders.failures[order.failureCode];

  return (
    <li className="overflow-hidden rounded-xl border">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? detailsId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:flex sm:gap-5 sm:px-5"
      >
        <span aria-hidden="true" className="hidden w-[88px] shrink-0 sm:flex">
          {orderDetails.slice(0, 2).map(({ id, course }) => (
            <span
              key={id}
              className="relative h-9 w-16 shrink-0 overflow-hidden rounded border-2 border-background bg-muted [&+&]:-ml-10"
            >
              <CourseImage course={course} sizes="64px" />
            </span>
          ))}
        </span>
        <span className="col-span-2 flex min-w-0 flex-col gap-0.5 sm:flex-1">
          <strong className="break-words font-semibold">
            {orders.name(orderDetails[0].course.title, orderDetails.length - 1)}
          </strong>
          <span className="tabular-nums text-muted-foreground">
            {formatDateTime(order.createdAt)}
          </span>
        </span>
        <Badge variant={variant} className="col-start-1 row-start-2 shrink-0">
          {orders.badges[badge]}
        </Badge>
        <strong className="col-span-2 col-start-2 row-start-2 text-right text-base font-semibold tabular-nums sm:min-w-[104px]">
          {formatCurrency(order.totalPrice)}
        </strong>
        <Chevron className="col-start-3 row-start-1 h-[18px] w-[18px] shrink-0" />
      </button>

      {note && (
        <div
          className={cn(
            "mx-4 mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-muted px-3 py-2.5 sm:mx-5",
            tab === "waiting" &&
              "bg-warning-subtle text-warning-subtle-foreground"
          )}
        >
          <p className="min-w-0 flex-1 basis-60">{note}</p>
          {isUnpaid && (
            <Button type="button" onClick={() => setIsPaying(true)}>
              {orders.payNow}
            </Button>
          )}
        </div>
      )}
      {isPaying && (
        <PayOrderDialog order={order} onClose={() => setIsPaying(false)} />
      )}

      {isOpen && (
        <div id={detailsId} className="border-t px-4 pb-4 pt-1 sm:px-5">
          <ul className="divide-y">
            {orderDetails.map((detail) => (
              <OrderCourseRow key={detail.id} detail={detail} />
            ))}
          </ul>
          <dl className="space-y-2 border-t pt-3.5 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">
                {messages.coupon.label}
              </dt>
              <dd className="min-w-0 break-words text-right">
                {order.coupon === NO_COUPON ? orders.noCoupon : order.coupon}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">
                {orders.orderNumber}
              </dt>
              <dd className="min-w-0 break-all text-right">{order.id}</dd>
            </div>
          </dl>
        </div>
      )}
    </li>
  );
}
