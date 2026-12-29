import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormCheckbox } from "@/components/Form";
import { FormNumberInput } from "@/components/FormNumberInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { FieldLegend, FieldSet } from "@/components/ui/Field";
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
  PASSWORD_LENGTH,
  createPasswordPolicySchema,
  type PasswordPolicyFormValues,
} from "@/features/admin/schemas/systemSettingsSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { PasswordPolicySettings } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";
import { cn } from "@/utils/cn";

function toFormValues(
  policy: PasswordPolicySettings
): PasswordPolicyFormValues {
  return {
    ...policy,
    minLength: String(policy.minLength),
    maxLength: String(policy.maxLength),
  };
}

export function PasswordPolicyCard() {
  const { title, text } = useMessages().admin.settings.policy;
  const { data, isError, refetch } = useSettingsQuery("password-policy");

  return data ? (
    <PasswordPolicyForm saved={data} />
  ) : (
    <SettingsCardWithoutData
      title={title}
      text={text}
      isError={isError}
      onRetry={refetch}
    />
  );
}

function PasswordPolicyForm({ saved }: { saved: PasswordPolicySettings }) {
  const messages = useMessages();
  const { admin, apiErrors, common, password, settings } = messages;
  const texts = admin.settings.policy;
  const language = useLanguage();
  const saveMutation = useSaveSettingsMutation("password-policy");
  const submitOnce = useSubmitOnce(saveMutation.isPending);
  const schema = createPasswordPolicySchema(messages);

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
  const values = useWatch({ control }) as PasswordPolicyFormValues;

  useUnsavedChanges(hasChanges(values, saved) ? texts.title : null);

  const handleEdit = () => {
    clearErrors();
    if (saveMutation.isSuccess) saveMutation.reset();
  };

  const chooseRules = (enabled: boolean) => {
    if (enabled === values.enabled) return;
    handleEdit();
    if (enabled) {
      setValue("enabled", true);
    } else {
      // The API needs every number, so what was typed must not stay.
      reset({ ...toFormValues(saved), enabled: false });
    }
  };

  const requirements = [
    { name: "requireUppercase", label: password.uppercase },
    { name: "requireLowercase", label: password.lowercase },
    { name: "requireNumber", label: password.number },
    { name: "requireSpecial", label: password.special },
  ] as const;

  const getEffect = () => {
    if (!values.enabled) return texts.defaultEffect;
    const parsed = schema.safeParse(values);
    if (!parsed.success) return admin.settings.correctFirst;
    const needed = requirements
      .filter(({ name }) => values[name])
      .map(({ label }) => label.charAt(0).toLowerCase() + label.slice(1));
    return texts.customEffect(
      parsed.data.minLength,
      parsed.data.maxLength,
      new Intl.ListFormat(language).format(needed)
    );
  };

  return (
    <SettingsCard title={texts.title} text={texts.text}>
      <form
        onSubmit={handleSubmit((policy) =>
          submitOnce(() =>
            saveMutation.mutate(policy, {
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
        onChange={handleEdit}
        noValidate
        className="flex flex-col gap-6"
      >
        <div
          role="group"
          aria-label={texts.whichRules}
          className="flex gap-0.5 self-start rounded-lg border bg-muted p-1"
        >
          {[false, true].map((enabled) => (
            <button
              key={String(enabled)}
              type="button"
              aria-pressed={values.enabled === enabled}
              onClick={() => chooseRules(enabled)}
              className={cn(
                "h-9 rounded-md px-4 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                values.enabled === enabled &&
                  "bg-background text-foreground shadow-sm"
              )}
            >
              {enabled ? texts.custom : texts.default}
            </button>
          ))}
        </div>
        {values.enabled && (
          <>
            <div className="grid items-start gap-x-8 gap-y-5 sm:grid-cols-2">
              <FormNumberInput
                control={control}
                name="minLength"
                label={texts.minLength}
                unit={texts.minLengthUnit}
                {...PASSWORD_LENGTH}
                onChange={handleEdit}
              />
              <FormNumberInput
                control={control}
                name="maxLength"
                label={texts.maxLength}
                unit={texts.maxLengthUnit}
                {...PASSWORD_LENGTH}
                onChange={handleEdit}
              />
            </div>
            <FieldSet className="gap-0">
              <FieldLegend variant="label">{texts.mustHave}</FieldLegend>
              <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {requirements.map(({ name, label }) => (
                  <FormCheckbox
                    key={name}
                    control={control}
                    name={name}
                    label={
                      name === "requireSpecial" ? texts.specialExample : label
                    }
                  />
                ))}
              </div>
            </FieldSet>
          </>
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
