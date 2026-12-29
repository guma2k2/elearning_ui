import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormDateTimeInput, FormInput, FormSelect } from "@/components/Form";
import { FieldGroup } from "@/components/ui/Field";
import { useUpdateProfileMutation } from "@/features/student/api/studentApi";
import {
  PhotoPicker,
  type ChosenPhoto,
} from "@/features/student/components/PhotoPicker";
import {
  SettingsFooter,
  SettingsSection,
} from "@/features/student/components/SettingsSection";
import {
  createProfileSchema,
  getToday,
  type ProfileFormValues,
} from "@/features/student/schemas/studentSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import { splitDate } from "@/utils/format";

interface ProfileSettingsProps {
  user: AuthUser;
  isOpen: boolean;
}

export function ProfileSettings({ user, isOpen }: ProfileSettingsProps) {
  const messages = useMessages();
  const { apiErrors, auth, settings } = messages;
  const updateMutation = useUpdateProfileMutation();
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
    updateMutation.mutate(
      {
        photoFile: chosenPhoto?.file ?? null,
        payload: {
          id: user.id,
          firstName,
          lastName,
          ...(gender && { gender }),
          ...(dateOfBirth && splitDate(dateOfBirth)),
        },
      },
      { onSuccess: () => setChosenPhoto(null) }
    );
  };

  return (
    <SettingsSection
      title={settings.profile}
      text={settings.profileText}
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
