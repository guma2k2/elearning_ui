import { z } from "zod";

export const cartCouponSchema = z.object({
  code: z.string().trim().min(1, "Please enter a coupon code."),
});

export type CartCouponFormValues = z.infer<typeof cartCouponSchema>;

export const checkoutSchema = z.object({
  bankCode: z.string(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
