import { z } from "zod";
import type { Messages } from "@/i18n/en";
import type { PasswordPolicy } from "@/types/passwordPolicy";

// The API cannot store more. Accented letters take 2 to 3 bytes.
const MAX_PASSWORD_BYTES = 72;

type PasswordRequirement =
  | "minLength"
  | "maxLength"
  | "maxBytes"
  | "uppercase"
  | "lowercase"
  | "number"
  | "special";

export type PasswordRule = Exclude<
  PasswordRequirement,
  "minLength" | "maxLength" | "maxBytes"
> | "length";

function findUnmetRequirements(
  password: string,
  policy: PasswordPolicy
): PasswordRequirement[] {
  const length = [...password].length;
  const checks: [isMet: boolean, requirement: PasswordRequirement][] = [
    [length >= policy.minLength, "minLength"],
    [length <= policy.maxLength, "maxLength"],
    [
      new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
      "maxBytes",
    ],
    [!policy.requireUppercase || /\p{Lu}/u.test(password), "uppercase"],
    [!policy.requireLowercase || /\p{Ll}/u.test(password), "lowercase"],
    [!policy.requireNumber || /[0-9]/.test(password), "number"],
    [!policy.requireSpecial || /[^\p{L}0-9\s]/u.test(password), "special"],
  ];
  return checks.filter(([isMet]) => !isMet).map(([, requirement]) => requirement);
}

/** The rules to show below a password field, and whether the password meets them. */
export function getPasswordRules(
  password: string,
  policy: PasswordPolicy
): { rule: PasswordRule; isMet: boolean }[] {
  const unmet = findUnmetRequirements(password, policy);
  const rules: [isRequired: boolean, rule: PasswordRule, isMet: boolean][] = [
    [
      true,
      "length",
      !unmet.includes("minLength") && !unmet.includes("maxLength"),
    ],
    [policy.requireUppercase, "uppercase", !unmet.includes("uppercase")],
    [policy.requireLowercase, "lowercase", !unmet.includes("lowercase")],
    [policy.requireNumber, "number", !unmet.includes("number")],
    [policy.requireSpecial, "special", !unmet.includes("special")],
  ];
  return rules
    .filter(([isRequired]) => isRequired)
    .map(([, rule, isMet]) => ({ rule, isMet }));
}

/** For fields that show the rules. Without a policy, the API decides. */
export function createNewPasswordSchema(
  policy: PasswordPolicy | undefined,
  texts: Messages["password"]
) {
  return z
    .string()
    .min(1, texts.required)
    .superRefine((password, ctx) => {
      if (!policy || password === "") return;
      const unmet = findUnmetRequirements(password, policy);
      if (unmet.length === 0) return;
      ctx.addIssue({
        code: "custom",
        message: unmet[0] === "maxBytes" ? texts.tooLong : texts.refused,
      });
    });
}

/** An empty string is valid and keeps the current password. Without a policy, the API decides. */
export function createOptionalPasswordSchema(
  policy: PasswordPolicy | undefined
) {
  return z.string().superRefine((password, ctx) => {
    if (!policy || password === "") return;
    const unmet = findUnmetRequirements(password, policy);
    if (unmet.length > 0) {
      const requirementTexts: Record<PasswordRequirement, string> = {
        minLength: `have at least ${policy.minLength} characters`,
        maxLength: `have at most ${policy.maxLength} characters`,
        maxBytes: "be shorter, because accented letters count more than once",
        uppercase: "contain an uppercase letter",
        lowercase: "contain a lowercase letter",
        number: "contain a number",
        special: "contain a special character",
      };
      ctx.addIssue({
        code: "custom",
        message: `Password must ${unmet
          .map((requirement) => requirementTexts[requirement])
          .join(", ")}.`,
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
