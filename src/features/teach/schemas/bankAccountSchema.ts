import { z } from "zod";
import type { Messages } from "@/i18n/en";

const MAX_NAME_LENGTH = 100;

export function createBankAccountSchema({ earnings, password }: Messages) {
  const { account } = earnings;

  return z.object({
    bankName: z
      .string()
      .trim()
      .min(1, account.bankRequired)
      .max(MAX_NAME_LENGTH, account.tooLong),
    accountNumber: z
      .string()
      .transform((value) => value.replace(/\s/g, ""))
      .pipe(z.string().regex(/^[A-Za-z0-9]{6,30}$/, account.numberHint)),
    accountName: z
      .string()
      .trim()
      .min(1, account.nameRequired)
      .max(MAX_NAME_LENGTH, account.tooLong),
    currentPassword: z.string().min(1, password.required),
  });
}
