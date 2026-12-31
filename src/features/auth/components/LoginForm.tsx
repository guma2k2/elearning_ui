"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput } from "@/components/Form";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import { FieldGroup } from "@/components/ui/Field";
import { useLoginMutation } from "@/features/auth/api/authApi";
import { AuthCard, AuthLink } from "@/features/auth/components/AuthCard";
import { SignInError } from "@/features/auth/components/SignInError";
import { SocialSignIn } from "@/features/auth/components/SocialSignIn";
import { SubmitButton } from "@/components/SubmitButton";
import {
  createLoginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/authSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { useSite } from "@/providers/SiteProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { ROUTES, SITES, withRedirect } from "@/utils/constants";

interface LoginFormProps {
  redirectTo?: string;
  /** Why the person came back from Google, GitHub or the page for the code. */
  returnedErrorCode?: string;
}

export function LoginForm({ redirectTo, returnedErrorCode }: LoginFormProps) {
  const messages = useMessages();
  const { auth, common } = messages;
  const { site, addresses } = useSite();
  const isStudentSite = site === SITES.STUDENT;
  const loginMutation = useLoginMutation(redirectTo);

  const staffPage = redirectTo?.startsWith(ROUTES.ADMIN)
    ? redirectTo
    : undefined;

  const { control, handleSubmit, resetField } = useForm<LoginFormValues>({
    resolver: zodResolver(createLoginSchema(messages)),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values, { onError: () => resetField("password") });
  };

  return (
    <AuthCard
      title={auth.signInTitles[site]}
      text={isStudentSite ? auth.signInText : auth.staffSignInText}
      footer={
        isStudentSite ? (
          <>
            {auth.newHere}{" "}
            <AuthLink href={withRedirect(ROUTES.REGISTER, redirectTo)}>
              {auth.createAccount}
            </AuthLink>
            <span className="mt-2 block">
              {auth.areYouInstructor}{" "}
              <AuthLink
                href={`${addresses.instructor}${withRedirect(ROUTES.LOGIN, staffPage)}`}
              >
                {auth.signInHere}
              </AuthLink>
            </span>
          </>
        ) : (
          auth.staffForgotPassword
        )
      }
    >
      {loginMutation.isError ? (
        <SignInError
          code={
            getApiErrorCode(loginMutation.error) ??
            API_ERROR_CODES.INTERNAL_ERROR
          }
          email={loginMutation.variables.email}
          redirectTo={redirectTo}
        />
      ) : (
        loginMutation.isIdle &&
        returnedErrorCode && <SignInError code={returnedErrorCode} />
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
          <FormInput
            control={control}
            name="email"
            label={auth.email}
            type="email"
            placeholder={auth.emailPlaceholder}
            autoComplete="email"
          />
          <FormPasswordInput
            control={control}
            name="password"
            label={auth.password}
            autoComplete="current-password"
            labelAction={
              isStudentSite && (
                <AuthLink href={ROUTES.FORGOT_PASSWORD}>
                  {auth.forgotLink}
                </AuthLink>
              )
            }
          />
          <SubmitButton isPending={loginMutation.isPending}>
            {common.signIn}
          </SubmitButton>
        </FieldGroup>
      </form>

      {isStudentSite && <SocialSignIn />}
    </AuthCard>
  );
}
