import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormCodeInput } from "@/components/FormCodeInput";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useChangeEmailMutation } from "@/features/student/api/studentApi";
import { SettingsFooter } from "@/features/student/components/SettingsSection";
import {
  emailCodesSchema,
  type EmailCodesFormValues,
} from "@/features/student/schemas/studentSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";

interface EmailCodesFormProps {
  currentEmail: string;
  newEmail: string;
  onChanged: () => void;
  onCancel: () => void;
}

export function EmailCodesForm({
  currentEmail,
  newEmail,
  onChanged,
  onCancel,
}: EmailCodesFormProps) {
  const { apiErrors, settings } = useMessages();
  const changeMutation = useChangeEmailMutation();
  const { error, isPending } = changeMutation;

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<EmailCodesFormValues>({
    resolver: zodResolver(emailCodesSchema),
    defaultValues: { currentEmailCode: "", newEmailCode: "" },
  });

  const getErrorText = () => {
    if (!error) return undefined;
    return getApiErrorCode(error) === API_ERROR_CODES.INVALID_CODE
      ? settings.wrongCodes
      : getApiErrorMessage(error, settings.saveFailed, apiErrors);
  };

  return (
    <form
      onSubmit={handleSubmit((codes) =>
        changeMutation.mutate(codes, { onSuccess: onChanged })
      )}
      noValidate
    >
      <FieldGroup className="gap-5">
        <div>
          <p className="font-semibold">{settings.enterCodes}</p>
          <p className="text-muted-foreground">{settings.codesLifetime}</p>
        </div>
        <FormCodeInput
          control={control}
          name="currentEmailCode"
          label={settings.codeSentTo(currentEmail)}
          autoFocus
        />
        <FormCodeInput
          control={control}
          name="newEmailCode"
          label={settings.codeSentTo(newEmail)}
        />
        <SettingsFooter
          submitLabel={settings.changeEmail}
          isPending={isPending}
          disabled={!isValid}
          error={getErrorText()}
        >
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isPending}
          >
            {settings.cancel}
          </Button>
        </SettingsFooter>
      </FieldGroup>
    </form>
  );
}
