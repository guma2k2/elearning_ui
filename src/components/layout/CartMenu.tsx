"use client";

import { useRef, type FocusEvent, type PointerEvent } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { CourseImage } from "@/components/CourseImage";
import { Price } from "@/components/Price";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useHeaderPanel } from "@/hooks/useHeaderPanel";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES, courseDetailRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

// Long enough to move the mouse from the button to the panel.
const CLOSE_DELAY_MS = 200;

/** A link to the cart. A mouse or the keyboard also opens a panel with the courses. */
export function CartMenu() {
  const { cart, common } = useMessages();
  const { data: cartItems } = useCartQuery({ enabled: true });
  const { rootRef, isOpen, setIsOpen } = useHeaderPanel();
  const closeTimer = useRef<number | undefined>(undefined);

  const courses = cartItems
    ?.filter((item) => !item.buyLater && item.availability === "AVAILABLE")
    .map((item) => item.course);
  const count = courses?.length ?? 0;

  const open = () => {
    window.clearTimeout(closeTimer.current);
    setIsOpen(true);
  };

  const openWithMouse = (event: PointerEvent) => {
    if (event.pointerType === "mouse") open();
  };

  const closeLater = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => setIsOpen(false),
      CLOSE_DELAY_MS
    );
  };

  const openWithKeyboard = (event: FocusEvent<HTMLDivElement>) => {
    const cameFromInside = event.currentTarget.contains(event.relatedTarget);
    if (!cameFromInside && event.target.matches(":focus-visible")) open();
  };

  const closeAfterLeaving = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={openWithMouse}
      onPointerLeave={closeLater}
      onFocus={openWithKeyboard}
      onBlur={closeAfterLeaving}
    >
      <Button variant="ghost" size="icon" className="relative" asChild>
        <Link
          href={ROUTES.CART}
          aria-label={count > 0 ? cart.titleWithCount(count) : cart.title}
          onClick={() => setIsOpen(false)}
        >
          <ShoppingCart className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge className="absolute right-px top-px h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
              {count}
            </Badge>
          )}
        </Link>
      </Button>

      {isOpen && courses && (
        <div className="absolute -right-2 top-full hidden w-[360px] pt-3 md:block">
          <div
            role="group"
            aria-label={cart.title}
            className="overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg"
          >
            {count === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-7 text-center text-sm">
                <ShoppingCart className="h-7 w-7 text-muted-foreground" />
                <p>{cart.empty}</p>
                <Button variant="link" size="sm" asChild>
                  <Link
                    href={ROUTES.COURSES_SEARCH}
                    onClick={() => setIsOpen(false)}
                  >
                    {common.findCourse}
                  </Link>
                </Button>
              </div>
            ) : (
              <>
                <h2 className="px-4 pb-2 pt-4 font-semibold">{cart.title}</h2>
                <ul className="max-h-[300px] divide-y overflow-y-auto">
                  {courses.map((course) => (
                    <li key={course.id}>
                      <Link
                        href={courseDetailRoute(course.id)}
                        onClick={() => setIsOpen(false)}
                        className="group flex gap-3 px-4 py-3 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        <span className="relative h-[45px] w-20 shrink-0 overflow-hidden rounded bg-muted">
                          <CourseImage course={course} sizes="80px" />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="break-words font-semibold group-hover:text-primary">
                            {course.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {course.createdBy}
                          </span>
                          <span className="flex items-baseline gap-2">
                            {course.free ? (
                              <span className="font-semibold">
                                {common.free}
                              </span>
                            ) : (
                              <Price
                                amount={course.discountedPrice}
                                originalAmount={course.price}
                                className="font-semibold"
                              />
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-3 border-t p-4">
                  <p className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {cart.totalBeforeCoupon}
                    </span>
                    <strong className="text-lg">
                      {formatCurrency(
                        courses.reduce(
                          (sum, course) => sum + course.discountedPrice,
                          0
                        )
                      )}
                    </strong>
                  </p>
                  <Button size="lg" asChild>
                    <Link href={ROUTES.CART} onClick={() => setIsOpen(false)}>
                      {cart.goToCart}
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
