"use client";

import type { ComponentProps, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";
import { FormBase, type FormControlProps } from "@/components/Form";
import { Input } from "@/components/ui/Input";
import { CODE_LENGTH } from "@/utils/constants";

type FormCodeInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
> = FormControlProps<TFieldValues, TName, TTransformedValues> &
  Pick<ComponentProps<typeof Input>, "autoFocus" | "onChange">;

/** For a code from an email or an authenticator app. Everything except digits is removed while typing. */
export function FormCodeInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
>({
  autoFocus,
  onChange,
  ...fieldProps
}: FormCodeInputProps<TFieldValues, TName, TTransformedValues>): ReactNode {
  return (
    <FormBase {...fieldProps}>
      {(field) => (
        <Input
          {...field}
          onChange={(event) => {
            onChange?.(event);
            field.onChange(
              event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH)
            );
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus={autoFocus}
        />
      )}
    </FormBase>
  );
}
