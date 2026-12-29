"use client";

import { Star } from "lucide-react";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";
import { formatRating } from "@/utils/format";

interface StarRatingProps {
  rating: number;
  count?: number;
  showValue?: boolean;
  size?: "sm" | "md";
  /** For the dark header of the course page. */
  onInverse?: boolean;
  className?: string;
}

const STAR_INDEXES = [1, 2, 3, 4, 5] as const;

export function StarRating({
  rating,
  count,
  showValue = true,
  size = "sm",
  onInverse = false,
  className,
}: StarRatingProps) {
  const language = useLanguage();
  const { course } = useMessages();
  const value = formatRating(rating, language);
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      {showValue && (
        <span
          className={cn(
            "font-bold",
            onInverse ? "text-inverse-foreground" : "text-rating-text",
            size === "sm" ? "text-xs" : "text-sm"
          )}
        >
          {value}
        </span>
      )}
      <div
        role="img"
        className="inline-flex items-center gap-0.5"
        aria-label={course.ratingLabel(value)}
      >
        {STAR_INDEXES.map((star) => {
          const filled = star <= Math.floor(rounded);
          const half = !filled && star - 0.5 === rounded;
          return (
            <Star
              key={star}
              className={cn(
                iconClass,
                filled
                  ? "fill-rating text-rating"
                  : half
                    ? "fill-rating/50 text-rating"
                    : onInverse
                      ? "text-inverse-muted/40"
                      : "text-muted-foreground/40"
              )}
            />
          );
        })}
      </div>
      {count !== undefined && (
        <span
          className={cn(
            "text-xs",
            onInverse ? "text-inverse-muted" : "text-muted-foreground"
          )}
        >
          ({count})
        </span>
      )}
    </div>
  );
}
