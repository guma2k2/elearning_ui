import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { FormNumberInput } from "@/components/FormNumberInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import {
  useSaveSettingsMutation,
  useSettingsQuery,
} from "@/features/admin/api/settingsApi";
import {
  SettingsCard,
  SettingsCardWithoutData,
  hasChanges,
} from "@/features/admin/components/settings/SettingsCard";
import {
  SHARE_PERCENT,
  createRevenueShareSchema,
} from "@/features/admin/schemas/systemSettingsSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import type { RevenueShareSettings } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";
import { formatCurrency } from "@/utils/format";

const EXAMPLE_PRICE = 200_000;

export function RevenueShareCard() {
  const { title, text } = useMessages().admin.settings.share;
  const { data, isError, refetch } = useSettingsQuery("revenue-share");

  return data ? (
    <RevenueShareForm saved={data} />
  ) : (
    <SettingsCardWithoutData
      title={title}
      text={text}
      isError={isError}
      onRetry={refetch}
    />
  );
}

function RevenueShareForm({ saved }: { saved: RevenueShareSettings }) {
  const messages = useMessages();
  const { admin, apiErrors, common, settings } = messages;
  const texts = admin.settings.share;
  const saveMutation = useSaveSettingsMutation("revenue-share");
  const submitOnce = useSubmitOnce(saveMutation.isPending);
  const schema = createRevenueShareSchema(messages);

  const { control, handleSubmit, clearErrors } = useForm({
    resolver: zodResolver(schema),
    reValidateMode: "onSubmit",
    defaultValues: { instructorPercent: String(saved.instructorPercent) },
  });
  const instructorPercent = useWatch({ control, name: "instructorPercent" });
  const typed = schema.safeParse({ instructorPercent });

  const isChanged = hasChanges({ instructorPercent }, { ...saved });
  useUnsavedChanges(isChanged ? texts.title : null);

  const handleEdit = () => {
    clearErrors();
    if (!saveMutation.isPending) saveMutation.reset();
  };

  return (
    <SettingsCard title={texts.title} text={texts.text}>
      <form
        onSubmit={handleSubmit((share) =>
          submitOnce(() => saveMutation.mutate(share))
        )}
        noValidate
        className="flex flex-col gap-6"
      >
        <FormNumberInput
          control={control}
          name="instructorPercent"
          label={texts.instructorGets}
          unit={texts.unit}
          {...SHARE_PERCENT}
          onChange={handleEdit}
        />
        {typed.success && (
          <ShareExample percent={typed.data.instructorPercent} />
        )}
        <p className="max-w-[65ch] text-muted-foreground">{texts.hint}</p>
        <SettingsFooter
          submitLabel={settings.saveChanges}
          isPending={saveMutation.isPending}
          error={
            saveMutation.isError
              ? getApiErrorMessage(
                  saveMutation.error,
                  common.saveFailed,
                  apiErrors
                )
              : undefined
          }
          savedText={
            saveMutation.isSuccess && !isChanged ? settings.saved : undefined
          }
        />
      </form>
    </SettingsCard>
  );
}

function ShareExample({ percent }: { percent: number }) {
  const { share: texts } = useMessages().admin.settings;
  const instructorAmount = (EXAMPLE_PRICE * percent) / 100;

  return (
    <div className="max-w-xl space-y-3 rounded-lg bg-muted px-4 py-3.5">
      <p className="font-semibold">
        {texts.example(formatCurrency(EXAMPLE_PRICE))}
      </p>
      <div
        aria-hidden
        className="h-3 overflow-hidden rounded-full bg-muted-foreground/30"
      >
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <div
        aria-live="polite"
        className="flex flex-wrap justify-between gap-x-6 gap-y-1 tabular-nums"
      >
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-primary" />
          {texts.instructor(formatCurrency(instructorAmount))}
        </span>
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30"
          />
          {texts.website(formatCurrency(EXAMPLE_PRICE - instructorAmount))}
        </span>
      </div>
    </div>
  );
}
