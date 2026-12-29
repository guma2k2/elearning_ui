import { useFormContext, useWatch } from "react-hook-form";
import { FormBase } from "@/components/Form";
import { FormRadioGroup } from "@/components/FormRadioGroup";
import { Input } from "@/components/ui/Input";
import type { PriceFormValues } from "@/utils/courseSchemas";
import { useMessages } from "@/i18n/LanguageProvider";

/** Longer numbers would lose digits. */
const MAX_PRICE_DIGITS = 12;

function groupDigits(digits: string): string {
  return digits && Number(digits).toLocaleString("vi-VN");
}

/** Belongs inside a FormProvider, because two different forms have a price. */
export function PriceFields() {
  const { control } = useFormContext<PriceFormValues>();
  const { common, search, teach } = useMessages();
  const priceKind = useWatch({ control, name: "priceKind" });

  return (
    <div className="space-y-3">
      <FormRadioGroup
        control={control}
        name="priceKind"
        label={teach.price}
        orientation="horizontal"
        options={[
          { value: "paid", label: search.paid },
          { value: "free", label: common.free },
        ]}
      />
      {priceKind === "paid" && (
        <FormBase control={control} name="price">
          {(field) => (
            <div className="relative max-w-40">
              <Input
                {...field}
                inputMode="numeric"
                autoComplete="off"
                aria-label={teach.priceInDong}
                value={groupDigits(field.value)}
                onChange={(event) =>
                  field.onChange(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, MAX_PRICE_DIGITS)
                  )
                }
                className="pr-8 text-right tabular-nums"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                ₫
              </span>
            </div>
          )}
        </FormBase>
      )}
    </div>
  );
}
