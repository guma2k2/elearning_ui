import { z } from "zod";
import type { Messages } from "@/i18n/en";

const MAX_REFERENCE_LENGTH = 100;

export function createPayoutSchema({ admin }: Messages) {
  const { dialog } = admin.payouts;

  return z.object({
    reference: z
      .string()
      .trim()
      .min(1, dialog.referenceRequired)
      .max(MAX_REFERENCE_LENGTH, dialog.referenceTooLong),
  });
}
