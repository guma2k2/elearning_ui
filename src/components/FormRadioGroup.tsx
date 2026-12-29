"use client";

import { FormBase, type FormControlFunc } from "@/components/Form";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "@/components/ui/Field";
import { RadioGroup, type RadioGroupProps } from "@/components/ui/RadioGroup";

export const FormRadioGroup: FormControlFunc<
  Pick<RadioGroupProps, "options" | "orientation" | "cards"> & {
    onChange?: RadioGroupProps["onChange"];
  }
> = ({
  control,
  label,
  name,
  description,
  options,
  orientation,
  cards,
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
            cards={cards}
          />
        </FieldSet>
      )}
    </FormBase>
  );
};
