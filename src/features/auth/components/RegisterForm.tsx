"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput } from "@/components/Form";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import { Alert } from "@/components/ui/Alert";
import { FieldGroup } from "@/components/ui/Field";
import { useRegisterMutation } from "@/features/auth/api/authApi";
import { AuthCard, AuthLink } from "@/features/auth/components/AuthCard";
import { SocialSignIn } from "@/features/auth/components/SocialSignIn";
import { SubmitButton } from "@/features/auth/components/SubmitButton";
import {
  createRegisterSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/authSchemas";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { useCodeSentStore } from "@/store/codeSentStore";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { ROUTES, verifyEmailRoute, withRedirect } from "@/utils/constants";

/** These are shown at their field. */
const FIELD_ERROR_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.USER_EMAIL_DUPLICATED,
  API_ERROR_CODES.PASSWORD_POLICY_VIOLATED,
  API_ERROR_CODES.ACCOUNT_NOT_VERIFIED,
];

interface RegisterFormProps {
  redirectTo?: string;
}

export function RegisterForm({ redirectTo }: RegisterFormProps) {
  const router = useRouter();
  const messages = useMessages();
  const { apiErrors, auth, common, password: passwordTexts } = messages;
  const registerMutation = useRegisterMutation();
  const setCodeSent = useCodeSentStore((state) => state.setCodeSent);
  const { data: policy, refetch: refetchPolicy } = usePasswordPolicyQuery();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(createRegisterSchema(messages, policy)),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const openCodePage = (email: string) => {
    setCodeSent(email);
    router.push(verifyEmailRoute(email, redirectTo));
  };

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values, {
      onSuccess: () => openCodePage(values.email),
      onError: (error) => {
        const code = getApiErrorCode(error);
        if (code === API_ERROR_CODES.ACCOUNT_NOT_VERIFIED) {
          // The API has just sent a new code.
          openCodePage(values.email);
        } else if (code === API_ERROR_CODES.USER_EMAIL_DUPLICATED) {
          setError(
            "email",
            { type: code, message: auth.emailTaken },
            { shouldFocus: true }
          );
        } else if (code === API_ERROR_CODES.PASSWORD_POLICY_VIOLATED) {
          setError(
            "password",
            { message: passwordTexts.refused },
            { shouldFocus: true }
          );
          void refetchPolicy();
        }
      },
    });
  };

  const signInLink = (
    <AuthLink href={withRedirect(ROUTES.LOGIN, redirectTo)}>
      {common.signIn}
    </AuthLink>
  );

  return (
    <AuthCard
      title={auth.createAccount}
      text={auth.registerText}
      footer={
        <>
          {auth.haveAccount} {signInLink}
        </>
      }
    >
      {registerMutation.isError &&
        !FIELD_ERROR_CODES.includes(
          getApiErrorCode(registerMutation.error)
        ) && (
          <Alert variant="destructive" title={auth.registerFailed}>
            {getApiErrorMessage(
              registerMutation.error,
              auth.tryLater,
              apiErrors
            )}
          </Alert>
        )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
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
          <div className="space-y-1">
            <FormInput
              control={control}
              name="email"
              label={auth.email}
              description={auth.emailHint}
              type="email"
              placeholder={auth.emailPlaceholder}
              autoComplete="email"
            />
            {errors.email?.type === API_ERROR_CODES.USER_EMAIL_DUPLICATED &&
              signInLink}
          </div>
          <FormPasswordInput
            control={control}
            name="password"
            label={auth.password}
            autoComplete="new-password"
            policy={policy}
          />
          <SubmitButton isPending={registerMutation.isPending}>
            {auth.createButton}
          </SubmitButton>
        </FieldGroup>
      </form>

      <SocialSignIn />
    </AuthCard>
  );
}
