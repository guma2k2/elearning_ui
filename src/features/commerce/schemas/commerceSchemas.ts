import { z } from "zod";

export const checkoutSchema = z.object({
  bankCode: z.string(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
