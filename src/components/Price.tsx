import { formatCurrency } from "@/utils/format";

interface PriceProps {
  amount: number;
  /** Shown crossed out when it is higher than the amount. */
  originalAmount: number;
  className?: string;
}

export function Price({ amount, originalAmount, className }: PriceProps) {
  return (
    <>
      <span className={className}>{formatCurrency(amount)}</span>
      {amount < originalAmount && (
        <del className="relative text-xs text-muted-foreground line-through">
          <span className="sr-only">Original price </span>
          {formatCurrency(originalAmount)}
        </del>
      )}
    </>
  );
}
