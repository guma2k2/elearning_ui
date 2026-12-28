"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { Price } from "@/components/Price";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  useDeleteCartMutation,
  useToggleBuyLaterMutation,
} from "@/features/commerce/api/commerceApi";
import type { CartAvailability, CartItem } from "@/types/cart";
import { courseDetailRoute } from "@/utils/constants";

const UNAVAILABLE_REASONS: Record<
  Exclude<CartAvailability, "AVAILABLE">,
  string
> = {
  OWNED: "You already own this course",
  NOT_ON_SALE: "No longer on sale",
};

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const deleteMutation = useDeleteCartMutation();
  const toggleBuyLaterMutation = useToggleBuyLaterMutation();

  return (
    <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start">
      <Link
        href={courseDetailRoute(item.course.id)}
        className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-40"
      >
        <Image
          src={item.course.image || "/images/banner-udemy.jpg"}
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
        <p className="text-xs text-muted-foreground">{item.course.createdBy}</p>
        {item.availability !== "AVAILABLE" && (
          <Badge variant="secondary" className="w-fit">
            {UNAVAILABLE_REASONS[item.availability]}
          </Badge>
        )}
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
          <Price
            amount={item.course.discountedPrice}
            originalAmount={item.course.price}
            className="font-bold text-primary"
          />
        )}
      </div>
    </div>
  );
}
