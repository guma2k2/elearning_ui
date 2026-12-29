import { z } from "zod";
import type { Messages } from "@/i18n/en";

function createPercentSchema({ admin }: Messages) {
  return z
    .string()
    .trim()
    .regex(/^([1-9]\d?|100)$/, admin.sales.percentInvalid);
}

function createPeriodFields({ admin }: Messages) {
  return {
    startTime: z.string().min(1, admin.sales.startRequired),
    endTime: z.string().min(1, admin.sales.endRequired),
  };
}

export interface PeriodFormValues {
  startTime: string;
  endTime: string;
}

/** The browser leaves out seconds that are 0. */
function withSeconds(time: string): string {
  return time.padEnd(19, ":00");
}

function endsAfterStart({ startTime, endTime }: PeriodFormValues): boolean {
  return withSeconds(endTime) > withSeconds(startTime);
}

export function createCouponSchema(messages: Messages) {
  const { coupons, sales } = messages.admin;
  return z
    .object({
      code: z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9_-]{1,50}$/, coupons.codeInvalid)
        .toUpperCase(),
      discountPercent: createPercentSchema(messages),
      maxUses: z
        .string()
        .trim()
        .regex(/^([1-9]\d*)?$/, coupons.limitInvalid),
      ...createPeriodFields(messages),
    })
    .refine(endsAfterStart, { message: sales.endAfterStart, path: ["endTime"] });
}

export type CouponFormValues = z.infer<ReturnType<typeof createCouponSchema>>;

export function createPromotionSchema(messages: Messages) {
  const { promotions, sales } = messages.admin;
  return z
    .object({
      name: z.string().trim().min(1, promotions.nameRequired).max(255),
      discountPercent: createPercentSchema(messages),
      ...createPeriodFields(messages),
    })
    .refine(endsAfterStart, { message: sales.endAfterStart, path: ["endTime"] });
}

export type PromotionFormValues = z.infer<
  ReturnType<typeof createPromotionSchema>
>;
