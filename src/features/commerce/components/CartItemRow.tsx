"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { CourseFacts } from "@/components/CourseFacts";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Button } from "@/components/ui/Button";
import {
  useDeleteCartMutation,
  useToggleBuyLaterMutation,
} from "@/features/commerce/api/commerceApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CartItem } from "@/types/cart";
import { courseDetailRoute } from "@/utils/constants";

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const { cart, common } = useMessages();
  const deleteMutation = useDeleteCartMutation();
  const toggleBuyLaterMutation = useToggleBuyLaterMutation();
  const { course, availability } = item;
  const moveText = item.buyLater ? cart.moveToCart : cart.saveForLater;

  return (
    <li className="grid grid-cols-[112px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-1 py-5 sm:grid-cols-[176px_minmax(0,1fr)_auto] sm:gap-5">
      <Link
        href={courseDetailRoute(course.id)}
        aria-hidden="true"
        tabIndex={-1}
        className="relative aspect-video overflow-hidden rounded-md bg-muted"
      >
        <CourseImage course={course} sizes="176px" />
      </Link>

      <div className="flex min-w-0 flex-col gap-1.5">
        <h3 className="break-words text-base font-semibold leading-[22px]">
          <Link
            href={courseDetailRoute(course.id)}
            className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {course.title}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground">{course.createdBy}</p>
        <p className="hidden text-xs text-muted-foreground sm:block">
          <CourseFacts course={course} />
        </p>
        {availability !== "AVAILABLE" && (
          <p className="flex items-start gap-2 text-warning-subtle-foreground">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            {cart.reasons[availability]}
          </p>
        )}
        <div className="-ml-1 flex flex-wrap gap-x-3">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="px-1"
            aria-label={`${moveText}: ${course.title}`}
            onClick={() => toggleBuyLaterMutation.mutate(item.id)}
            disabled={toggleBuyLaterMutation.isPending}
          >
            {moveText}
          </Button>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="px-1 text-muted-foreground hover:text-destructive"
            aria-label={`${cart.remove}: ${course.title}`}
            onClick={() => deleteMutation.mutate(item.id)}
            disabled={deleteMutation.isPending}
          >
            {cart.remove}
          </Button>
        </div>
      </div>

      {availability === "AVAILABLE" && (
        <p className="col-start-2 flex items-baseline gap-2 text-base tabular-nums sm:col-start-auto sm:flex-col sm:items-end sm:gap-0.5">
          {course.free ? (
            <span className="font-semibold">{common.free}</span>
          ) : (
            <Price
              amount={course.discountedPrice}
              originalAmount={course.price}
              className="font-semibold"
            />
          )}
        </p>
      )}
    </li>
  );
}
