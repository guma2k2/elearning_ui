import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormNumberInput } from "@/components/FormNumberInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { Switch } from "@/components/ui/Switch";
import {
  useSaveSettingsMutation,
  useSettingsQuery,
} from "@/features/admin/api/settingsApi";
import {
  SettingsCard,
  SettingsCardWithoutData,
  SettingsEffect,
  hasChanges,
} from "@/features/admin/components/settings/SettingsCard";
import {
  LOCK_MINUTES,
  LOCK_TRIES,
  createSignInLockSchema,
  type SignInLockFormValues,
} from "@/features/admin/schemas/systemSettingsSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import type { SignInLockSettings } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

function toFormValues(lock: SignInLockSettings): SignInLockFormValues {
  return {
    enabled: lock.enabled,
    threshold: String(lock.threshold),
    lockoutMinutes: String(lock.lockoutMinutes),
    resetAfterMinutes: String(lock.resetAfterMinutes),
  };
}

export function SignInLockCard() {
  const { title, text } = useMessages().admin.settings.lock;
  const { data, isError, refetch } = useSettingsQuery("account-lockout");

  return data ? (
    <SignInLockForm saved={data} />
  ) : (
    <SettingsCardWithoutData
      title={title}
      text={text}
      isError={isError}
      onRetry={refetch}
    />
  );
}

function SignInLockForm({ saved }: { saved: SignInLockSettings }) {
  const messages = useMessages();
  const { admin, apiErrors, common, settings } = messages;
  const texts = admin.settings.lock;
  const saveMutation = useSaveSettingsMutation("account-lockout");
  const submitOnce = useSubmitOnce(saveMutation.isPending);
  const schema = createSignInLockSchema(messages);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    reValidateMode: "onSubmit",
    defaultValues: toFormValues(saved),
  });
  const values = useWatch({ control }) as SignInLockFormValues;

  useUnsavedChanges(hasChanges(values, saved) ? texts.title : null);

  const handleEdit = () => {
    clearErrors();
    if (saveMutation.isSuccess) saveMutation.reset();
  };

  const switchLock = (enabled: boolean) => {
    handleEdit();
    if (enabled) {
      setValue("enabled", true);
    } else {
      // The API needs every number, so what was typed must not stay.
      reset({ ...toFormValues(saved), enabled: false });
    }
  };

  const getEffect = () => {
    if (!values.enabled) return texts.offEffect;
    const parsed = schema.safeParse(values);
    return parsed.success
      ? texts.onEffect(parsed.data.threshold, parsed.data.lockoutMinutes)
      : admin.settings.correctFirst;
  };

  return (
    <SettingsCard
      title={texts.title}
      text={texts.text}
      action={
        <Switch
          label={texts.switch}
          checked={values.enabled}
          onChange={switchLock}
        />
      }
    >
      <form
        onSubmit={handleSubmit((lock) =>
          submitOnce(() =>
            saveMutation.mutate(lock, {
              onError: (error) =>
                setError("root", {
                  message: getApiErrorMessage(
                    error,
                    common.saveFailed,
                    apiErrors
                  ),
                }),
            })
          )
        )}
        noValidate
        className="flex flex-col gap-6"
      >
        {values.enabled && (
          <div className="grid items-start gap-x-8 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(234px,1fr))]">
            <FormNumberInput
              control={control}
              name="threshold"
              label={texts.threshold}
              unit={texts.tries}
              {...LOCK_TRIES}
              onChange={handleEdit}
            />
            <FormNumberInput
              control={control}
              name="lockoutMinutes"
              label={texts.lockoutMinutes}
              unit={texts.minutes}
              {...LOCK_MINUTES}
              onChange={handleEdit}
            />
            <FormNumberInput
              control={control}
              name="resetAfterMinutes"
              label={texts.resetAfterMinutes}
              unit={texts.minutes}
              {...LOCK_MINUTES}
              onChange={handleEdit}
            />
          </div>
        )}
        <SettingsEffect title={texts.effect}>{getEffect()}</SettingsEffect>
        <SettingsFooter
          submitLabel={settings.saveChanges}
          isPending={saveMutation.isPending}
          error={errors.root?.message}
          savedText={saveMutation.isSuccess ? settings.saved : undefined}
        />
      </form>
    </SettingsCard>
  );
}
