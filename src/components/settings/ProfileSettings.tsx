import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { FormDateTimeInput, FormInput, FormSelect } from "@/components/Form";
import { PhotoPicker } from "@/components/settings/PhotoPicker";
import {
  SettingsFooter,
  SettingsSection,
} from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { AuthUser, ProfileUpdate } from "@/types/auth";
import { splitDate } from "@/utils/format";
import type { ChosenPhoto } from "@/utils/media";
import {
  createProfileSchema,
  getToday,
  type ProfileFormValues,
} from "@/utils/settingsSchemas";

interface ProfileSettingsProps {
  user: AuthUser;
  mutation: UseMutationResult<void, Error, ProfileUpdate>;
  text: string;
  isOpen: boolean;
}

export function ProfileSettings({
  user,
  mutation: updateMutation,
  text,
  isOpen,
}: ProfileSettingsProps) {
  const messages = useMessages();
  const { apiErrors, auth, settings } = messages;
  const submitOnce = useSubmitOnce(updateMutation.isPending);
  const [chosenPhoto, setChosenPhoto] = useState<ChosenPhoto | null>(null);

  const { control, handleSubmit } = useForm<ProfileFormValues>({
    resolver: zodResolver(
      createProfileSchema(messages, user.dateOfBirth !== "")
    ),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
    },
  });

  const genderOptions = [
    // The API can't remove a saved gender.
    ...(user.gender === ""
      ? [{ value: "", label: settings.genders.notSpecified }]
      : []),
    { value: "MALE", label: settings.genders.MALE },
    { value: "FEMALE", label: settings.genders.FEMALE },
  ];

  const hideSaved = () => {
    if (updateMutation.isSuccess) updateMutation.reset();
  };

  const onSubmit = ({
    firstName,
    lastName,
    gender,
    dateOfBirth,
  }: ProfileFormValues) => {
    submitOnce(() =>
      updateMutation.mutate(
        {
          photoFile: chosenPhoto?.file ?? null,
          firstName,
          lastName,
          ...(gender && { gender }),
          ...(dateOfBirth && splitDate(dateOfBirth)),
        },
        {
          onSuccess: () => setChosenPhoto(null),
          onError: (reason) => {
            // Without the new photo, the rest can still be saved.
            if (getApiErrorCode(reason) === API_ERROR_CODES.MEDIA_STORAGE_FULL) {
              setChosenPhoto(null);
            }
          },
        }
      )
    );
  };

  return (
    <SettingsSection
      title={settings.profile}
      text={text}
      isOpen={isOpen}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={hideSaved}
        noValidate
      >
        <FieldGroup className="gap-5">
          <PhotoPicker
            name={`${user.firstName} ${user.lastName}`}
            savedPhoto={user.photoUrl}
            chosenPhoto={chosenPhoto}
            onChoose={setChosenPhoto}
          />
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormInput
              control={control}
              name="firstName"
              label={auth.firstName}
              autoComplete="given-name"
            />
            <FormInput
              control={control}
              name="lastName"
              label={auth.lastName}
              autoComplete="family-name"
            />
          </div>
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormSelect
              control={control}
              name="gender"
              label={settings.gender}
              options={genderOptions}
            />
            <FormDateTimeInput
              control={control}
              name="dateOfBirth"
              label={settings.dateOfBirth}
              max={getToday()}
              autoComplete="bday"
            />
          </div>
          <SettingsFooter
            submitLabel={settings.saveChanges}
            isPending={updateMutation.isPending}
            error={
              updateMutation.isError
                ? getApiErrorMessage(
                    updateMutation.error,
                    settings.saveFailed,
                    apiErrors
                  )
                : undefined
            }
            savedText={updateMutation.isSuccess ? settings.saved : undefined}
          />
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
