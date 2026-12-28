"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Tag, X } from "lucide-react";
import { z } from "zod";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useApplyCouponMutation } from "@/hooks/useApplyCouponMutation";
import { getApiErrorMessage } from "@/types/api";
import type { Coupon } from "@/types/cart";

const couponSchema = z.object({
  code: z.string().trim().min(1, "Please enter a coupon code."),
});

type CouponFormValues = z.infer<typeof couponSchema>;

interface CouponFormProps {
  coupon: Coupon | null;
  onChange: (coupon: Coupon | null) => void;
}

export function CouponForm({ coupon, onChange }: CouponFormProps) {
  const applyMutation = useApplyCouponMutation();
  const { control, handleSubmit, reset } = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = (values: CouponFormValues) => {
    applyMutation.mutate(values.code, {
      onSuccess: (appliedCoupon) => {
        onChange(appliedCoupon);
        reset();
      },
    });
  };

  return (
    <>
      {coupon && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-primary" />
            <span>
              <strong>{coupon.code}</strong> applied ({coupon.discountPercent}%
              off)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Remove coupon"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex items-start gap-2"
        noValidate
      >
        <div className="flex-1">
          <FieldGroup className="gap-0">
            <FormInput
              control={control}
              name="code"
              placeholder="Enter coupon code"
              aria-label="Coupon code"
              disabled={Boolean(coupon)}
            />
          </FieldGroup>
        </div>
        <Button
          type="submit"
          variant="secondary"
          disabled={Boolean(coupon) || applyMutation.isPending}
        >
          {applyMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Apply
        </Button>
      </form>

      {applyMutation.isError && (
        <p className="text-xs text-destructive">
          {getApiErrorMessage(
            applyMutation.error,
            "Invalid or expired coupon."
          )}
        </p>
      )}
    </>
  );
}
