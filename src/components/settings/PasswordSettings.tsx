import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import {
  SettingsFooter,
  SettingsSection,
} from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { ChangePasswordRequest } from "@/types/auth";
import {
  createChangePasswordSchema,
  type ChangePasswordFormValues,
} from "@/utils/settingsSchemas";

interface PasswordSettingsProps {
  mutation: UseMutationResult<unknown, Error, ChangePasswordRequest>;
  text: string;
  isOpen: boolean;
}

export function PasswordSettings({
  mutation: changeMutation,
  text,
  isOpen,
}: PasswordSettingsProps) {
  const messages = useMessages();
  const { apiErrors, password: passwordTexts, settings } = messages;
  const submitOnce = useSubmitOnce(changeMutation.isPending);
  const { data: policy, refetch: refetchPolicy } = usePasswordPolicyQuery();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } =
    useForm<ChangePasswordFormValues>({
      resolver: zodResolver(createChangePasswordSchema(messages, policy)),
      defaultValues: { currentPassword: "", newPassword: "" },
    });

  const onSubmit = (values: ChangePasswordFormValues) => {
    submitOnce(() =>
      changeMutation.mutate(values, {
        onSuccess: () => reset(),
        onError: (error) => {
          const code = getApiErrorCode(error);
          if (code === API_ERROR_CODES.CURRENT_PASSWORD_INCORRECT) {
            setError(
              "currentPassword",
              { message: settings.wrongPassword },
              { shouldFocus: true }
            );
          } else if (code === API_ERROR_CODES.PASSWORD_POLICY_VIOLATED) {
            setError(
              "newPassword",
              { message: passwordTexts.refused },
              { shouldFocus: true }
            );
            void refetchPolicy();
          } else {
            setError("root", {
              message: getApiErrorMessage(error, settings.saveFailed, apiErrors),
            });
          }
        },
      })
    );
  };

  return (
    <SettingsSection
      title={settings.password}
      text={text}
      isOpen={isOpen}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => changeMutation.isSuccess && changeMutation.reset()}
        noValidate
      >
        <FieldGroup className="gap-5">
          <FormPasswordInput
            control={control}
            name="currentPassword"
            label={settings.currentPassword}
            autoComplete="current-password"
          />
          <FormPasswordInput
            control={control}
            name="newPassword"
            label={settings.newPassword}
            autoComplete="new-password"
            policy={policy}
          />
          <SettingsFooter
            submitLabel={settings.changePassword}
            isPending={changeMutation.isPending}
            error={errors.root?.message}
            savedText={
              changeMutation.isSuccess ? settings.passwordChanged : undefined
            }
          />
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
