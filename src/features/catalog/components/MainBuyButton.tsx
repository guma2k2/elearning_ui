"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CourseBuying } from "@/features/catalog/hooks/useCourseBuying";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";
import { ROUTES, courseLearningRoute } from "@/utils/constants";

interface MainBuyButtonProps {
  course: Course;
  buying: CourseBuying;
}

/** The first button of the buy box, which the bar on phones shows too. */
export function MainBuyButton({ course, buying }: MainBuyButtonProps) {
  const messages = useMessages();
  const { state, isSaving, addToCart, enroll } = buying;

  switch (state) {
    case "pending":
      return <Skeleton className="h-11 min-w-36" />;
    case "failed":
    case "staff":
      return null;
    case "owned":
      return (
        <Button size="lg" asChild>
          <Link href={courseLearningRoute(course.slug)}>
            {messages.buying.goToCourse}
          </Link>
        </Button>
      );
    case "inCart":
      return (
        <Button size="lg" asChild>
          <Link href={ROUTES.CART}>{messages.cart.goToCart}</Link>
        </Button>
      );
    case "free":
    case "buyable":
      return (
        <Button
          type="button"
          size="lg"
          disabled={isSaving}
          onClick={state === "free" ? enroll : addToCart}
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          {state === "free"
            ? messages.buying.enroll
            : messages.buying.addToCart}
        </Button>
      );
  }
}
