import { cn } from "@/utils/cn";

export interface ProgressProps {
  /** From 0 to 100. */
  value: number;
  label: string;
  showValue?: boolean;
  /** For the dark top bar of the learning page. */
  onInverse?: boolean;
  className?: string;
}

export function Progress({
  value,
  label,
  showValue = false,
  onInverse = false,
  className,
}: ProgressProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className={cn(
          "h-2 flex-1 overflow-hidden rounded-full",
          onInverse ? "bg-inverse-raised" : "bg-muted"
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            onInverse ? "bg-inverse-foreground" : "bg-primary"
          )}
          style={{ width: `${value}%` }}
        />
      </div>
      {showValue && (
        <span
          className={cn(
            "text-xs tabular-nums",
            onInverse ? "text-inverse-muted" : "text-muted-foreground"
          )}
        >
          {value}%
        </span>
      )}
    </div>
  );
}
