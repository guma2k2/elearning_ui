"use client";

import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import type { FieldPath, FieldValues } from "react-hook-form";
import { FormBase, type FormControlProps } from "@/components/Form";
import { useMessages } from "@/i18n/LanguageProvider";

const STEP_BUTTON_CLASS =
  "grid place-items-center bg-muted hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50";

type FormNumberInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
> = Omit<
  FormControlProps<TFieldValues, TName, TTransformedValues>,
  "label"
> & {
  label: string;
  /** For the buttons. The schema has to check what is typed. */
  min: number;
  max: number;
  /** Shown after the field, for example "minutes". */
  unit: string;
  /** After typing and after a click on a button. */
  onChange?: () => void;
};

/** A whole number with buttons for one less and one more. The value is a string, as it was typed. */
export function FormNumberInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues,
>({
  min,
  max,
  unit,
  onChange,
  ...fieldProps
}: FormNumberInputProps<TFieldValues, TName, TTransformedValues>): ReactNode {
  const { common } = useMessages();
  const { label } = fieldProps;

  return (
    <FormBase {...fieldProps}>
      {(field) => {
        const unitId = `${field.id}-unit`;
        const current = Number.parseInt(field.value, 10) || 0;
        const change = (value: string) => {
          field.onChange(value);
          onChange?.();
        };
        const step = (value: number) =>
          change(String(Math.min(max, Math.max(min, value))));

        return (
          <div className="flex items-center gap-3">
            <div className="grid h-11 shrink-0 grid-cols-[40px_64px_40px] overflow-hidden rounded-md border border-input text-foreground focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 has-aria-invalid:border-destructive">
              <button
                type="button"
                aria-label={common.oneLess(label)}
                disabled={current <= min}
                onClick={() => step(current - 1)}
                className={STEP_BUTTON_CLASS}
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <input
                {...field}
                onChange={(event) => change(event.target.value)}
                aria-invalid={field["aria-invalid"] || undefined}
                aria-describedby={unitId}
                inputMode="numeric"
                autoComplete="off"
                className="w-full border-x bg-background text-center font-semibold tabular-nums outline-none"
              />
              <button
                type="button"
                aria-label={common.oneMore(label)}
                disabled={current >= max}
                onClick={() => step(current + 1)}
                className={STEP_BUTTON_CLASS}
              >
                <Plus className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <span id={unitId} className="text-muted-foreground">
              {unit}
            </span>
          </div>
        );
      }}
    </FormBase>
  );
}
