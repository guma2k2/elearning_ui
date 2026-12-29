import { z } from "zod";
import type { Messages } from "@/i18n/en";

export function createReviewDecisionSchema({ admin }: Messages) {
  return z.object({
    decision: z.enum(["ACCEPT", "CLOSE"], admin.payments.decisionRequired),
  });
}

export type ReviewDecisionValues = z.infer<
  ReturnType<typeof createReviewDecisionSchema>
>;

export function createTransferDecisionSchema({ admin }: Messages) {
  return z
    .object({
      decision: z.enum(["ASSIGN", "CLOSE"], admin.payments.decisionRequired),
      orderId: z.string().trim(),
    })
    .refine(
      ({ decision, orderId }) =>
        decision !== "ASSIGN" || z.uuid().safeParse(orderId).success,
      { message: admin.orders.fullId, path: ["orderId"] }
    );
}

export type TransferDecisionValues = z.infer<
  ReturnType<typeof createTransferDecisionSchema>
>;
