import { z } from "zod";
import type { PasswordPolicy } from "@/types/passwordPolicy";

// The API cannot store more. Accented letters take 2 to 3 bytes.
const MAX_PASSWORD_BYTES = 72;

/** The requirements that a password does not meet, worded to follow "Password must". */
function findUnmetRequirements(
  password: string,
  policy: PasswordPolicy
): string[] {
  const length = [...password].length;
  const checks: [isMet: boolean, requirement: string][] = [
    [
      length >= policy.minLength,
      `have at least ${policy.minLength} characters`,
    ],
    [length <= policy.maxLength, `have at most ${policy.maxLength} characters`],
    [
      new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
      "be shorter, because accented letters count more than once",
    ],
    [
      !policy.requireUppercase || /\p{Lu}/u.test(password),
      "contain an uppercase letter",
    ],
    [
      !policy.requireLowercase || /\p{Ll}/u.test(password),
      "contain a lowercase letter",
    ],
    [!policy.requireNumber || /[0-9]/.test(password), "contain a number"],
    [
      !policy.requireSpecial || /[^\p{L}0-9\s]/u.test(password),
      "contain a special character",
    ],
  ];
  return checks.filter(([isMet]) => !isMet).map(([, requirement]) => requirement);
}

/** An empty string is valid and keeps the current password. Without a policy, the API decides. */
export function createOptionalPasswordSchema(
  policy: PasswordPolicy | undefined
) {
  return z.string().superRefine((password, ctx) => {
    if (!policy || password === "") return;
    const unmet = findUnmetRequirements(password, policy);
    if (unmet.length > 0) {
      ctx.addIssue({
        code: "custom",
        message: `Password must ${unmet.join(", ")}.`,
      });
    }
  });
}

export function createPasswordSchema(policy: PasswordPolicy | undefined) {
  return createOptionalPasswordSchema(policy).min(1, "Password is required.");
}

export function describePasswordPolicy(
  policy: PasswordPolicy | undefined
): string | undefined {
  if (!policy) return undefined;
  const contents = [
    policy.requireUppercase && "an uppercase letter",
    policy.requireLowercase && "a lowercase letter",
    policy.requireNumber && "a number",
    policy.requireSpecial && "a special character",
  ].filter((content) => content !== false);
  const length = `${policy.minLength} to ${policy.maxLength} characters`;
  return contents.length > 0
    ? `${length}, with ${contents.join(", ")}.`
    : `${length}.`;
}
