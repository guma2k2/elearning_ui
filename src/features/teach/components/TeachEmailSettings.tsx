import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { FormInput } from "@/components/Form";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import {
  SettingsFooter,
  SettingsSection,
} from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { useChangeEmailMutation } from "@/features/teach/api/accountApi";
import {
  createEmailChangeSchema,
  type EmailChangeFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";

interface TeachEmailSettingsProps {
  currentEmail: string;
  isOpen: boolean;
}

export function TeachEmailSettings({
  currentEmail,
  isOpen,
}: TeachEmailSettingsProps) {
  const messages = useMessages();
  const { apiErrors, settings } = messages;
  const { mutate, isPending } = useChangeEmailMutation();
  const submitOnce = useSubmitOnce(isPending);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EmailChangeFormValues>({
    resolver: zodResolver(createEmailChangeSchema(messages, currentEmail)),
    defaultValues: { newEmail: "", password: "" },
  });

  const showError = (error: Error) => {
    const code = getApiErrorCode(error);
    if (code === API_ERROR_CODES.CURRENT_PASSWORD_INCORRECT) {
      setError(
        "password",
        { message: settings.wrongPassword },
        { shouldFocus: true }
      );
      return;
    }
    const message = getApiErrorMessage(error, settings.saveFailed, apiErrors);
    if (code === API_ERROR_CODES.USER_EMAIL_DUPLICATED) {
      setError("newEmail", { message }, { shouldFocus: true });
    } else {
      setError("root", { message });
    }
  };

  return (
    <SettingsSection
      title={settings.email}
      text={settings.signInWith(currentEmail)}
      isOpen={isOpen}
    >
      <form
        onSubmit={handleSubmit(({ newEmail, password }) =>
          submitOnce(() =>
            mutate(
              { newEmail, currentPassword: password },
              { onError: showError }
            )
          )
        )}
        noValidate
      >
        <FieldGroup className="gap-5">
          <FormInput
            control={control}
            name="newEmail"
            label={settings.newEmail}
            type="email"
            autoComplete="email"
          />
          <FormPasswordInput
            control={control}
            name="password"
            label={settings.currentPassword}
            autoComplete="current-password"
          />
          <p className="flex items-start gap-2 text-warning-subtle-foreground">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {settings.signedOutEverywhere}
          </p>
          <SettingsFooter
            submitLabel={settings.changeEmail}
            isPending={isPending}
            error={errors.root?.message}
          />
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
