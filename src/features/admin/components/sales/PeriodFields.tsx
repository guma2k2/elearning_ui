import { useFormContext } from "react-hook-form";
import { FormDateTimeInput } from "@/components/Form";
import type { PeriodFormValues } from "@/features/admin/schemas/salesSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { describeTimeZone, getTimeZoneLabel } from "@/utils/timeZone";

/** Start and end of a coupon or promotion, for a form inside a FormProvider. */
export function PeriodFields({ timeZone }: { timeZone: string }) {
  const { control } = useFormContext<PeriodFormValues>();
  const { admin, settings } = useMessages();

  return (
    <>
      <FormDateTimeInput
        control={control}
        name="startTime"
        label={admin.sales.start}
        withTime
      />
      <FormDateTimeInput
        control={control}
        name="endTime"
        label={admin.sales.end}
        withTime
      />
      <p className="text-xs text-muted-foreground">
        {admin.sales.timeZone(
          getTimeZoneLabel(describeTimeZone(timeZone), settings.vietnamCity)
        )}
      </p>
    </>
  );
}
