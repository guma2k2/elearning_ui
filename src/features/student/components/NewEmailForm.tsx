import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useRequestEmailChangeMutation } from "@/features/student/api/studentApi";
import { SettingsFooter } from "@/features/student/components/SettingsSection";
import {
  createNewEmailFormSchema,
  type NewEmailFormValues,
} from "@/features/student/schemas/studentSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface NewEmailFormProps {
  currentEmail: string;
  onSent: (newEmail: string) => void;
  onCancel: () => void;
}

export function NewEmailForm({
  currentEmail,
  onSent,
  onCancel,
}: NewEmailFormProps) {
  const messages = useMessages();
  const { apiErrors, settings } = messages;
  const requestMutation = useRequestEmailChangeMutation();

  const { control, handleSubmit, setError } = useForm<NewEmailFormValues>({
    resolver: zodResolver(createNewEmailFormSchema(messages, currentEmail)),
    defaultValues: { newEmail: "" },
  });

  const onSubmit = ({ newEmail }: NewEmailFormValues) => {
    requestMutation.mutate(newEmail, {
      onSuccess: () => onSent(newEmail),
      onError: (error) =>
        setError(
          "newEmail",
          {
            message: getApiErrorMessage(
              error,
              settings.sendCodesFailed,
              apiErrors
            ),
          },
          { shouldFocus: true }
        ),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-5">
        <FormInput
          control={control}
          name="newEmail"
          label={settings.newEmail}
          description={settings.codesHint(currentEmail)}
          type="email"
          autoComplete="email"
          autoFocus
        />
        <SettingsFooter
          submitLabel={settings.sendCodes}
          isPending={requestMutation.isPending}
        >
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={requestMutation.isPending}
          >
            {settings.cancel}
          </Button>
        </SettingsFooter>
      </FieldGroup>
    </form>
  );
}
