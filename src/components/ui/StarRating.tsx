import { Star } from "lucide-react";
import { cn } from "@/utils/cn";

interface StarRatingProps {
  rating: number;
  count?: number;
  showValue?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const STAR_INDEXES = [1, 2, 3, 4, 5] as const;

export function StarRating({
  rating,
  count,
  showValue = true,
  size = "sm",
  className,
}: StarRatingProps) {
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      {showValue && (
        <span
          className={cn(
            "font-bold text-amber-600",
            size === "sm" ? "text-xs" : "text-sm"
          )}
        >
          {rating.toFixed(1)}
        </span>
      )}
      <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {STAR_INDEXES.map((star) => {
          const filled = star <= Math.floor(rounded);
          const half = !filled && star - 0.5 === rounded;
          return (
            <Star
              key={star}
              className={cn(
                iconClass,
                filled
                  ? "fill-amber-400 text-amber-400"
                  : half
                    ? "fill-amber-400/50 text-amber-400"
                    : "text-muted-foreground/40"
              )}
            />
          );
        })}
      </div>
      {count !== undefined && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}
