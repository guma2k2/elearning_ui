"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  DateTimeInput,
  type DateTimeInputProps,
} from "@/components/ui/DateTimeInput";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { RadioGroup, type RadioGroupProps } from "@/components/ui/RadioGroup";
import { Select, type SelectProps } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

export type FormControlProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> = {
  name: TName;
  label?: ReactNode;
  labelAction?: ReactNode;
  description?: ReactNode;
  control: ControllerProps<TFieldValues, TName, TTransformedValues>["control"];
};

type FormBaseProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> = FormControlProps<TFieldValues, TName, TTransformedValues> & {
  horizontal?: boolean;
  controlFirst?: boolean;
  children: (
    field: Parameters<
      ControllerProps<TFieldValues, TName, TTransformedValues>["render"]
    >[0]["field"] & {
      "aria-invalid": boolean;
      id: string;
    }
  ) => ReactNode;
};

type FormControlFunc<
  ExtraProps extends Record<string, unknown> = Record<never, never>,
> = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>(
  props: FormControlProps<TFieldValues, TName, TTransformedValues> & ExtraProps
) => ReactNode;

export function FormBase<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>({
  children,
  control,
  label,
  labelAction,
  name,
  description,
  controlFirst,
  horizontal,
}: FormBaseProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const labelElement = (
          <>
            {labelAction ? (
              <div className="flex items-center justify-between gap-2">
                {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
                {labelAction}
              </div>
            ) : (
              label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            )}
            {description && <FieldDescription>{description}</FieldDescription>}
          </>
        );
        const hasContent = Boolean(label || labelAction || description);
        const fieldControl = children({
          ...field,
          id: field.name,
          "aria-invalid": fieldState.invalid,
        });
        const errorElement = fieldState.invalid && (
          <FieldError errors={[fieldState.error]} />
        );

        return (
          <Field
            data-invalid={fieldState.invalid}
            orientation={horizontal ? "horizontal" : undefined}
          >
            {controlFirst ? (
              <>
                {fieldControl}
                <FieldContent>
                  {labelElement}
                  {errorElement}
                </FieldContent>
              </>
            ) : (
              <>
                {hasContent && <FieldContent>{labelElement}</FieldContent>}
                {fieldControl}
                {errorElement}
              </>
            )}
          </Field>
        );
      }}
    />
  );
}

export default FormBase;

export const FormInput: FormControlFunc<
  Omit<ComponentProps<typeof Input>, "name" | "value" | "defaultValue">
> = ({
  control,
  label,
  labelAction,
  name,
  description,
  onChange,
  ...inputProps
}) => {
  return (
    <FormBase
      control={control}
      label={label}
      labelAction={labelAction}
      name={name}
      description={description}
    >
      {(field) => (
        <Input
          {...field}
          {...inputProps}
          value={field.value ?? ""}
          onChange={(e) => {
            if (inputProps.type === "number") {
              const val = e.target.value === "" ? 0 : Number(e.target.value);
              field.onChange(val);
            } else {
              field.onChange(e);
            }
            onChange?.(e);
          }}
        />
      )}
    </FormBase>
  );
};

export const FormTextarea: FormControlFunc<
  Omit<ComponentProps<typeof Textarea>, "name" | "value" | "defaultValue">
> = ({ control, label, labelAction, name, description, ...textareaProps }) => {
  return (
    <FormBase
      control={control}
      label={label}
      labelAction={labelAction}
      name={name}
      description={description}
    >
      {(field) => (
        <Textarea {...field} {...textareaProps} value={field.value ?? ""} />
      )}
    </FormBase>
  );
};

export const FormSelect: FormControlFunc<
  Omit<SelectProps, "name" | "value" | "defaultValue">
> = ({ control, label, labelAction, name, description, ...selectProps }) => {
  return (
    <FormBase
      control={control}
      label={label}
      labelAction={labelAction}
      name={name}
      description={description}
    >
      {(field) => (
        <Select {...field} {...selectProps} value={field.value ?? ""} />
      )}
    </FormBase>
  );
};

export const FormCheckbox: FormControlFunc<
  Omit<ComponentProps<"input">, "name" | "value" | "checked" | "type">
> = ({
  control,
  label,
  labelAction,
  name,
  description,
  className,
  ...inputProps
}) => {
  return (
    <FormBase
      control={control}
      label={label}
      labelAction={labelAction}
      name={name}
      description={description}
      horizontal
      controlFirst
    >
      {(field) => (
        <input
          {...inputProps}
          id={field.id}
          name={field.name}
          ref={field.ref}
          onBlur={field.onBlur}
          type="checkbox"
          aria-invalid={field["aria-invalid"]}
          checked={Boolean(field.value)}
          onChange={(event) => field.onChange(event.target.checked)}
          className={className ?? "h-4 w-4 shrink-0 rounded border-input accent-primary"}
        />
      )}
    </FormBase>
  );
};

export const FormDateTimeInput: FormControlFunc<
  Omit<DateTimeInputProps, "name" | "value" | "defaultValue">
> = ({ control, label, labelAction, name, description, ...inputProps }) => {
  return (
    <FormBase
      control={control}
      label={label}
      labelAction={labelAction}
      name={name}
      description={description}
    >
      {(field) => (
        <DateTimeInput {...field} {...inputProps} value={field.value ?? ""} />
      )}
    </FormBase>
  );
};

export const FormRadioGroup: FormControlFunc<
  Pick<RadioGroupProps, "options" | "orientation"> & {
    onChange?: RadioGroupProps["onChange"];
  }
> = ({
  control,
  label,
  name,
  description,
  options,
  orientation,
  onChange,
}) => {
  return (
    <FormBase control={control} name={name}>
      {(field) => (
        <FieldSet>
          <FieldLegend variant="label">{label}</FieldLegend>
          {description && <FieldDescription>{description}</FieldDescription>}
          <RadioGroup
            {...field}
            onChange={(value) => {
              field.onChange(value);
              onChange?.(value);
            }}
            role="presentation"
            options={options}
            orientation={orientation}
          />
        </FieldSet>
      )}
    </FormBase>
  );
};
