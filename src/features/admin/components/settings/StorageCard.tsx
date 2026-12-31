import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { FormNumberInput } from "@/components/FormNumberInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { Alert } from "@/components/ui/Alert";
import { Progress } from "@/components/ui/Progress";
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
  TOTAL_STORAGE_GB,
  VIDEO_SIZE_MB,
  createStorageSchema,
  type StorageFormValues,
} from "@/features/admin/schemas/systemSettingsSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { MediaStorage } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";
import { BYTES_PER_GB, formatBytes } from "@/utils/format";

export function StorageCard() {
  const { title, text } = useMessages().admin.settings.storage;
  const { data, isError, refetch } = useSettingsQuery("media-storage");

  return data ? (
    <SettingsCard title={title} text={text}>
      <StorageInUse storage={data} />
      <StorageForm saved={data} />
    </SettingsCard>
  ) : (
    <SettingsCardWithoutData
      title={title}
      text={text}
      isError={isError}
      onRetry={refetch}
    />
  );
}

function StorageInUse({
  storage: { usedBytes, maxTotalGb },
}: {
  storage: MediaStorage;
}) {
  const { storage: texts } = useMessages().admin.settings;
  const language = useLanguage();
  const totalBytes = maxTotalGb * BYTES_PER_GB;
  const usage = texts.usage(
    formatBytes(usedBytes, language),
    formatBytes(totalBytes, language)
  );

  return (
    <div className="space-y-3">
      <p className="font-semibold tabular-nums">{usage}</p>
      <Progress
        value={Math.min(100, Math.floor((usedBytes / totalBytes) * 100))}
        label={usage}
        className="max-w-xl"
      />
      {usedBytes >= totalBytes && (
        <Alert variant="warning" title={texts.fullTitle}>
          {texts.fullText}
        </Alert>
      )}
      <p className="max-w-[65ch] text-muted-foreground">{texts.hint}</p>
    </div>
  );
}

function StorageForm({ saved }: { saved: MediaStorage }) {
  const messages = useMessages();
  const { admin, apiErrors, common, settings } = messages;
  const texts = admin.settings.storage;
  const saveMutation = useSaveSettingsMutation("media-storage");
  const submitOnce = useSubmitOnce(saveMutation.isPending);

  const { control, handleSubmit, clearErrors } = useForm({
    resolver: zodResolver(createStorageSchema(messages)),
    reValidateMode: "onSubmit",
    defaultValues: {
      maxTotalGb: String(saved.maxTotalGb),
      maxVideoMb: String(saved.maxVideoMb),
    },
  });
  const values = useWatch({ control }) as StorageFormValues;

  const { maxTotalGb, maxVideoMb } = saved;
  const isChanged = hasChanges(values, { maxTotalGb, maxVideoMb });
  useUnsavedChanges(isChanged ? texts.title : null);

  const typedTotalGb = Number(values.maxTotalGb);
  const stopsUploads =
    typedTotalGb !== maxTotalGb &&
    Number.isInteger(typedTotalGb) &&
    typedTotalGb >= TOTAL_STORAGE_GB.min &&
    typedTotalGb * BYTES_PER_GB <= saved.usedBytes;

  const handleEdit = () => {
    clearErrors();
    if (!saveMutation.isPending) saveMutation.reset();
  };

  return (
    <form
      onSubmit={handleSubmit((limits) =>
        submitOnce(() => saveMutation.mutate(limits))
      )}
      noValidate
      className="flex flex-col gap-6"
    >
      <div className="grid items-start gap-x-8 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(234px,1fr))]">
        <FormNumberInput
          control={control}
          name="maxTotalGb"
          label={texts.total}
          unit="GB"
          {...TOTAL_STORAGE_GB}
          onChange={handleEdit}
        />
        <FormNumberInput
          control={control}
          name="maxVideoMb"
          label={texts.largestVideo}
          unit="MB"
          {...VIDEO_SIZE_MB}
          onChange={handleEdit}
        />
      </div>
      {stopsUploads && (
        <Alert title={texts.belowUsedTitle}>{texts.belowUsedText}</Alert>
      )}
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
  );
}
