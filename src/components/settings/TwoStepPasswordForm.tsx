import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import {
  useStartTwoStepMutation,
  useTwoStepErrorText,
} from "@/hooks/useTwoStep";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { TwoStepSetup } from "@/types/twoStep";
import { ROUTES } from "@/utils/constants";
import {
  createTwoStepPasswordSchema,
  type TwoStepPasswordFormValues,
} from "@/utils/settingsSchemas";

interface TwoStepPasswordFormProps {
  isStudent: boolean;
  onStarted: (setup: TwoStepSetup) => void;
  onAlreadyOn: () => void;
  onCancel: () => void;
}

export function TwoStepPasswordForm({
  isStudent,
  onStarted,
  onAlreadyOn,
  onCancel,
}: TwoStepPasswordFormProps) {
  const messages = useMessages();
  const { auth, settings, twoStep } = messages;
  const { mutate, isPending } = useStartTwoStepMutation();
  const submitOnce = useSubmitOnce(isPending);
  const getErrorText = useTwoStepErrorText();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TwoStepPasswordFormValues>({
    resolver: zodResolver(createTwoStepPasswordSchema(messages)),
    defaultValues: { setupPassword: "" },
  });

  const showError = (error: Error) => {
    const code = getApiErrorCode(error);
    if (code === API_ERROR_CODES.MFA_ALREADY_ENABLED) {
      onAlreadyOn();
    } else if (code === API_ERROR_CODES.CURRENT_PASSWORD_INCORRECT) {
      setError(
        "setupPassword",
        { message: settings.wrongPassword },
        { shouldFocus: true }
      );
    } else {
      setError("root", { message: getErrorText(error) });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(({ setupPassword }) =>
        submitOnce(() =>
          mutate(setupPassword, { onSuccess: onStarted, onError: showError })
        )
      )}
      noValidate
    >
      <FieldGroup className="gap-5">
        <FormPasswordInput
          control={control}
          name="setupPassword"
          label={settings.currentPassword}
          autoComplete="current-password"
          autoFocus
        />
        {isStudent && (
          <p className="text-muted-foreground">
            {twoStep.socialPassword}{" "}
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="font-medium text-primary hover:underline"
            >
              {auth.forgotLink}
            </Link>
          </p>
        )}
        <SettingsFooter
          submitLabel={twoStep.next}
          isPending={isPending}
          error={errors.root?.message}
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
