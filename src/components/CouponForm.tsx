"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Tag, X } from "lucide-react";
import { z } from "zod";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { useApplyCouponMutation } from "@/hooks/useApplyCouponMutation";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Coupon } from "@/types/cart";

const createCouponSchema = (requiredMessage: string) =>
  z.object({ code: z.string().trim().min(1, requiredMessage) });

type CouponFormValues = z.infer<ReturnType<typeof createCouponSchema>>;

interface CouponFormProps {
  coupon: Coupon | null;
  onChange: (coupon: Coupon | null) => void;
  /** A coupon that was applied before and is not valid anymore. */
  refused?: { code: string; reason: string };
}

export function CouponForm({ coupon, onChange, refused }: CouponFormProps) {
  const { apiErrors, coupon: texts } = useMessages();
  const applyMutation = useApplyCouponMutation();
  const refusedReason = refused?.reason;
  // React Hook Form shows these again whenever the object changes.
  const errors = useMemo(
    () =>
      refusedReason
        ? { code: { type: "refused", message: refusedReason } }
        : undefined,
    [refusedReason]
  );
  const { control, handleSubmit, reset, setError } = useForm<CouponFormValues>({
    resolver: zodResolver(createCouponSchema(texts.required)),
    defaultValues: { code: refused?.code ?? "" },
    errors,
  });

  const onSubmit = (values: CouponFormValues) => {
    applyMutation.mutate(values.code, {
      onSuccess: (appliedCoupon) => {
        onChange(appliedCoupon);
        reset({ code: "" });
      },
      onError: (error) =>
        setError("code", {
          message: getApiErrorMessage(error, texts.failed, apiErrors),
        }),
    });
  };

  if (coupon) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-success-subtle py-1.5 pl-3 pr-1.5 text-sm text-success-subtle-foreground">
        <Tag className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1 break-words">
          <strong className="font-semibold">{coupon.code}</strong>{" "}
          {texts.applied(coupon.discountPercent)}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          aria-label={texts.remove(coupon.code)}
          onClick={() => onChange(null)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"
      noValidate
    >
      <FormInput
        control={control}
        name="code"
        label={texts.label}
        placeholder={texts.placeholder}
        autoComplete="off"
      />
      <Button
        type="submit"
        variant="secondary"
        className="mt-[26px]"
        disabled={applyMutation.isPending}
      >
        {applyMutation.isPending && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        {texts.apply}
      </Button>
    </form>
  );
}
