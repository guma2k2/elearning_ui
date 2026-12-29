"use client";

import { useState, type ReactNode } from "react";
import { Check, Dot, Eye, EyeOff } from "lucide-react";
import type { FieldPath, FieldValues } from "react-hook-form";
import { FormBase, type FormControlProps } from "@/components/Form";
import { Input } from "@/components/ui/Input";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { cn } from "@/utils/cn";
import { getPasswordRules } from "@/utils/passwordPolicy";

interface PasswordRulesProps {
  id: string;
  password: string;
  policy: PasswordPolicy;
}

function PasswordRules({ id, password, policy }: PasswordRulesProps) {
  const { password: texts } = useMessages();
  const names = {
    ...texts,
    length: texts.length(policy.minLength, policy.maxLength),
  };

  return (
    <ul
      id={id}
      aria-label={texts.rules}
      className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground"
    >
      {getPasswordRules(password, policy).map(({ rule, isMet }) => {
        const Icon = isMet ? Check : Dot;
        return (
          <li
            key={rule}
            className={cn(
              "flex items-center gap-1.5",
              isMet && "text-success-subtle-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {names[rule]}
            {isMet && <span className="sr-only">, {texts.done}</span>}
          </li>
        );
      })}
    </ul>
  );
}

type FormPasswordInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
> = FormControlProps<TFieldValues, TName, TTransformedValues> & {
  autoComplete: "current-password" | "new-password";
  autoFocus?: boolean;
  /** Shows the rules for a new password below the field. */
  policy?: PasswordPolicy;
};

export function FormPasswordInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
>({
  autoComplete,
  autoFocus,
  policy,
  ...fieldProps
}: FormPasswordInputProps<
  TFieldValues,
  TName,
  TTransformedValues
>): ReactNode {
  const { password: texts } = useMessages();
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;

  return (
    <FormBase {...fieldProps}>
      {(field) => {
        const rulesId = `${field.id}-rules`;
        return (
          <>
            <div className="relative">
              <Input
                {...field}
                type={isShown ? "text" : "password"}
                autoComplete={autoComplete}
                autoFocus={autoFocus}
                aria-describedby={policy && rulesId}
                className="pr-12"
              />
              <button
                type="button"
                aria-label={texts.show}
                aria-pressed={isShown}
                onClick={() => setIsShown(!isShown)}
                className="absolute right-0.5 top-0.5 grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-primary"
              >
                <Icon className="h-4.5 w-4.5" aria-hidden />
              </button>
            </div>
            {policy && (
              <PasswordRules
                id={rulesId}
                password={field.value}
                policy={policy}
              />
            )}
          </>
        );
      }}
    </FormBase>
  );
}
