import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import { Alert } from "@/components/ui/Alert";
import { FieldGroup } from "@/components/ui/Field";
import { useResetPasswordMutation } from "@/features/auth/api/authApi";
import { AuthCard, BackToSignIn } from "@/features/auth/components/AuthCard";
import { SubmitButton } from "@/features/auth/components/SubmitButton";
import {
  createResetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/features/auth/schemas/authSchemas";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";

interface ResetPasswordFormProps {
  token: string;
  onExpired: () => void;
  onSaved: () => void;
}

export function ResetPasswordForm({
  token,
  onExpired,
  onSaved,
}: ResetPasswordFormProps) {
  const messages = useMessages();
  const { apiErrors, auth, password: passwordTexts } = messages;
  const resetMutation = useResetPasswordMutation();
  const { data: policy, refetch: refetchPolicy } = usePasswordPolicyQuery();

  const { control, handleSubmit, setError } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(createResetPasswordSchema(messages, policy)),
    defaultValues: { password: "", passwordAgain: "" },
  });

  const onSubmit = ({ password }: ResetPasswordFormValues) => {
    resetMutation.mutate(
      // The API expects the reset token in the "email" field.
      { email: token, password },
      {
        onSuccess: onSaved,
        onError: (error) => {
          const code = getApiErrorCode(error);
          if (code === API_ERROR_CODES.INVALID_CODE) {
            onExpired();
          } else if (code === API_ERROR_CODES.PASSWORD_POLICY_VIOLATED) {
            setError(
              "password",
              { message: passwordTexts.refused },
              { shouldFocus: true }
            );
            void refetchPolicy();
          }
        },
      }
    );
  };

  return (
    <AuthCard
      title={auth.newPasswordTitle}
      text={auth.newPasswordText}
      footer={<BackToSignIn />}
    >
      {resetMutation.isError &&
        getApiErrorCode(resetMutation.error) !==
          API_ERROR_CODES.PASSWORD_POLICY_VIOLATED && (
          <Alert variant="destructive" title={auth.savePasswordFailed}>
            {getApiErrorMessage(resetMutation.error, auth.tryLater, apiErrors)}
          </Alert>
        )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
          <FormPasswordInput
            control={control}
            name="password"
            label={auth.newPassword}
            autoComplete="new-password"
            policy={policy}
            autoFocus
          />
          <FormPasswordInput
            control={control}
            name="passwordAgain"
            label={auth.newPasswordAgain}
            autoComplete="new-password"
          />
          <SubmitButton isPending={resetMutation.isPending}>
            {auth.savePassword}
          </SubmitButton>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
