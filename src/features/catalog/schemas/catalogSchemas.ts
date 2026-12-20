import { z } from "zod";

export const couponSchema = z.object({
  code: z.string().trim().min(1, "Please enter a coupon code."),
});

export type CouponFormValues = z.infer<typeof couponSchema>;
