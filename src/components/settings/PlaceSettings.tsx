import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormSelect } from "@/components/Form";
import {
  SettingsFooter,
  SettingsSection,
} from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useSavePlaceMutation } from "@/hooks/useSavePlaceMutation";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { LANGUAGES, LANGUAGE_NAMES } from "@/i18n/language";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import {
  placeSchema,
  type PlaceFormValues,
} from "@/utils/settingsSchemas";
import {
  VIETNAM_TIME_ZONE,
  describeTimeZone,
  getResolvedBrowserTimeZone,
  listTimeZones,
  resolveTimeZone,
  type TimeZoneEntry,
} from "@/utils/timeZone";

const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({
  value: language,
  label: LANGUAGE_NAMES[language],
}));

interface PlaceSettingsProps {
  user: AuthUser;
  text: string;
  isOpen: boolean;
}

export function PlaceSettings({ user, text, isOpen }: PlaceSettingsProps) {
  const { apiErrors, language: languageTexts, settings } = useMessages();
  const saveMutation = useSavePlaceMutation(user);
  const submitOnce = useSubmitOnce(saveMutation.isPending);
  const browserTimeZone = getResolvedBrowserTimeZone();
  const savedTimeZone =
    user.timezone === null
      ? browserTimeZone
      : (resolveTimeZone(user.timezone) ?? user.timezone);
  const timeZones = useMemo(
    () => listTimeZones(savedTimeZone),
    [savedTimeZone]
  );

  const { control, handleSubmit, setValue } = useForm<PlaceFormValues>({
    resolver: zodResolver(placeSchema),
    defaultValues: { language: user.language, timezone: savedTimeZone },
  });
  const chosenTimeZone = useWatch({ control, name: "timezone" });

  // The header can change the language too.
  useEffect(() => {
    setValue("language", user.language);
  }, [setValue, user.language]);

  const getLabel = ({ timeZone, city, offset }: TimeZoneEntry) => {
    const name = timeZone === VIETNAM_TIME_ZONE ? settings.vietnamCity : city;
    return offset === null ? name : `(UTC${offset}) ${name}`;
  };

  const hideSaved = () => {
    if (saveMutation.isSuccess) saveMutation.reset();
  };

  return (
    <SettingsSection
      title={settings.place}
      text={text}
      isOpen={isOpen}
    >
      <form
        onSubmit={handleSubmit((values) =>
          submitOnce(() => saveMutation.mutate(values))
        )}
        onChange={hideSaved}
        noValidate
      >
        <FieldGroup className="gap-5">
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormSelect
              control={control}
              name="language"
              label={languageTexts.label}
              options={LANGUAGE_OPTIONS}
            />
            <FormSelect
              control={control}
              name="timezone"
              label={settings.timeZone}
              options={timeZones.map((entry) => ({
                value: entry.timeZone,
                label: getLabel(entry),
              }))}
            />
          </div>
          {chosenTimeZone !== browserTimeZone && (
            <p className="text-muted-foreground">
              {settings.browserTimeZone(
                getLabel(describeTimeZone(browserTimeZone))
              )}{" "}
              <Button
                type="button"
                variant="link"
                className="h-auto p-0"
                onClick={() => {
                  setValue("timezone", browserTimeZone, { shouldDirty: true });
                  hideSaved();
                }}
              >
                {settings.useIt}
              </Button>
            </p>
          )}
          <SettingsFooter
            submitLabel={settings.saveChanges}
            isPending={saveMutation.isPending}
            error={
              saveMutation.isError
                ? getApiErrorMessage(
                    saveMutation.error,
                    settings.saveFailed,
                    apiErrors
                  )
                : undefined
            }
            savedText={saveMutation.isSuccess ? settings.saved : undefined}
          />
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
