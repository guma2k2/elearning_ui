"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormCodeInput } from "@/components/FormCodeInput";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { FieldGroup } from "@/components/ui/Field";
import { useSignInCodeMutation } from "@/features/auth/api/authApi";
import { AuthCard, AuthLink } from "@/features/auth/components/AuthCard";
import {
  codeSchema,
  type CodeFormValues,
} from "@/features/auth/schemas/authSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  SIGN_IN_ENDED_CODES,
  getApiErrorCode,
} from "@/types/api";
import { CODE_LENGTH, ROUTES, withRedirect } from "@/utils/constants";

interface SignInCodeFormProps {
  redirectTo?: string;
}

/** The second step of a sign-in for accounts that use an authenticator app. */
export function SignInCodeForm({ redirectTo }: SignInCodeFormProps) {
  const { auth, common } = useMessages();
  const codeMutation = useSignInCodeMutation(redirectTo);
  const submitOnce = useSubmitOnce(codeMutation.isPending);

  const { control, handleSubmit, setError, clearErrors, resetField } =
    useForm<CodeFormValues>({
      resolver: zodResolver(codeSchema),
      reValidateMode: "onSubmit",
      defaultValues: { code: "" },
    });
  const code = useWatch({ control, name: "code" });
  const errorCode = getApiErrorCode(codeMutation.error);

  const onSubmit = (values: CodeFormValues) => {
    submitOnce(() =>
      codeMutation.mutate(values, {
        onError: (error) => {
          const failure = getApiErrorCode(error);
          if (failure === API_ERROR_CODES.INVALID_CODE) {
            resetField("code");
            setError(
              "code",
              { message: auth.appCodeWrong },
              { shouldFocus: true }
            );
          } else if (failure === API_ERROR_CODES.TOO_MANY_REQUESTS) {
            resetField("code");
          }
        },
      })
    );
  };

  const renderAlert = () => {
    if (errorCode === API_ERROR_CODES.TOO_MANY_REQUESTS) {
      return (
        <Alert variant="warning" title={auth.tooManyCodesTitle}>
          {auth.tooManyCodesText}
        </Alert>
      );
    }
    const isShownElsewhere =
      errorCode === API_ERROR_CODES.INVALID_CODE ||
      (errorCode !== undefined && SIGN_IN_ENDED_CODES.includes(errorCode));
    return (
      codeMutation.isError &&
      !isShownElsewhere && (
        <Alert variant="destructive" title={auth.signInFailed}>
          {auth.tryLater}
        </Alert>
      )
    );
  };

  return (
    <AuthCard
      title={auth.appCodeTitle}
      text={auth.appCodeText}
      footer={
        <AuthLink href={withRedirect(ROUTES.LOGIN, redirectTo)}>
          {auth.backToSignIn}
        </AuthLink>
      }
    >
      {renderAlert()}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
          <FormCodeInput
            control={control}
            name="code"
            label={auth.code}
            onChange={() => clearErrors("code")}
            autoFocus
          />
          <SubmitButton
            isPending={codeMutation.isPending}
            disabled={code.length < CODE_LENGTH}
          >
            {common.signIn}
          </SubmitButton>
        </FieldGroup>
      </form>
      <p className="text-muted-foreground">{auth.lostPhone}</p>
    </AuthCard>
  );
}
