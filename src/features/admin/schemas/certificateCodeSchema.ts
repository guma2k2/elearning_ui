import { z } from "zod";
import type { Messages } from "@/i18n/en";

/** The code alone, or the address of the certificate's page. */
const CODE_OR_LINK_PATTERN =
  /^(?:\S*\/certificates\/)?([a-z0-9]{16})\/?(?:[?#]\S*)?$/i;

export function createCertificateCodeSchema({ admin }: Messages) {
  return z.object({
    code: z
      .string()
      .trim()
      .transform((text, context) => {
        const code = CODE_OR_LINK_PATTERN.exec(text)?.[1];
        if (!code) {
          context.addIssue({
            code: "custom",
            message: admin.certificates.codeInvalid,
          });
          return z.NEVER;
        }
        return code.toUpperCase();
      }),
  });
}
