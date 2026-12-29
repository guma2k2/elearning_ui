import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { Coupon } from "@/types/cart";
import { formatCurrency } from "@/utils/format";

interface CheckoutSummaryProps {
  subtotal: number;
  total: number;
  coupon?: Coupon;
  couponError?: string;
  isBusy: boolean;
  isCompleting: boolean;
}

export function CheckoutSummary({
  subtotal,
  total,
  coupon,
  couponError,
  isBusy,
  isCompleting,
}: CheckoutSummaryProps) {
  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="text-lg">Order summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {coupon && (
            <div className="flex justify-between text-primary">
              <span>
                Coupon ({coupon.code}) (-{coupon.discountPercent}%)
              </span>
              <span>-{formatCurrency(subtotal - total)}</span>
            </div>
          )}
          {couponError && (
            <p className="text-xs text-destructive">
              {couponError} The total does not include it.
            </p>
          )}
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isBusy}>
          {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
          {isCompleting ? "Completing your order..." : "Complete payment"}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secured by VNPay
        </p>
      </CardContent>
    </Card>
  );
}
