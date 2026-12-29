import { useForm, useWatch } from "react-hook-form";
import { FormCheckbox } from "@/components/Form";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import {
  useSaveSettingsMutation,
  useSettingsQuery,
} from "@/features/admin/api/settingsApi";
import {
  SettingsCard,
  SettingsCardWithoutData,
} from "@/features/admin/components/settings/SettingsCard";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import type { NotificationSettings } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

const TYPES = [
  "purchaseCompleted",
  "newQuestion",
  "newAnswer",
  "courseReviewed",
  "paymentActionRequired",
] as const satisfies readonly (keyof NotificationSettings)[];

const CHANNELS = ["realtime", "email"] as const;

export function NotificationSettingsCard() {
  const { title, text } = useMessages().admin.settings.notifications;
  const { data, isError, refetch } = useSettingsQuery("notifications");

  return data ? (
    <NotificationSettingsForm saved={data} />
  ) : (
    <SettingsCardWithoutData
      title={title}
      text={text}
      isError={isError}
      onRetry={refetch}
    />
  );
}

function NotificationSettingsForm({ saved }: { saved: NotificationSettings }) {
  const { admin, apiErrors, common, settings } = useMessages();
  const texts = admin.settings.notifications;
  const saveMutation = useSaveSettingsMutation("notifications");
  const submitOnce = useSubmitOnce(saveMutation.isPending);
  const { control, handleSubmit } = useForm({ defaultValues: saved });
  const values = useWatch({ control }) as NotificationSettings;
  const isChanged = TYPES.some((type) =>
    CHANNELS.some((channel) => values[type][channel] !== saved[type][channel])
  );
  useUnsavedChanges(isChanged ? texts.title : null);

  return (
    <SettingsCard title={texts.title} text={texts.text}>
      <form
        onSubmit={handleSubmit((choices) =>
          submitOnce(() => saveMutation.mutate(choices))
        )}
        onChange={() => {
          if (!saveMutation.isPending) saveMutation.reset();
        }}
        noValidate
        className="flex flex-col gap-6"
      >
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="pb-2.5 font-normal">
                {texts.when}
              </th>
              {CHANNELS.map((channel) => (
                <th
                  key={channel}
                  scope="col"
                  className="w-20 whitespace-nowrap pb-2.5 pl-4 font-normal"
                >
                  {texts.channels[channel]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPES.map((type) => {
              const { name, receiver } = texts.types[type];
              return (
                <tr key={type} className="border-t">
                  <th scope="row" className="py-3 text-left font-medium">
                    {name}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {receiver}
                    </span>
                  </th>
                  {CHANNELS.map((channel) => (
                    <td key={channel} className="pl-4">
                      <FormCheckbox
                        control={control}
                        name={`${type}.${channel}`}
                        label={
                          <span className="sr-only">
                            {`${name}: ${texts.channels[channel]}`}
                          </span>
                        }
                        className="h-5 w-5 accent-primary"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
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
