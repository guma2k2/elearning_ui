"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput } from "@/components/Form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useSendCodeMutation } from "@/features/auth/api/authApi";
import {
  AuthCard,
  AuthDone,
  BackToSignIn,
} from "@/features/auth/components/AuthCard";
import { CodeForm } from "@/features/auth/components/CodeForm";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";
import { SubmitButton } from "@/features/auth/components/SubmitButton";
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas/authSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface EmailStepProps {
  email: string;
  hasExpired: boolean;
  onSent: (email: string) => void;
}

function EmailStep({ email, hasExpired, onSent }: EmailStepProps) {
  const messages = useMessages();
  const { apiErrors, auth } = messages;
  const sendCodeMutation = useSendCodeMutation("forgot");
  const { control, handleSubmit } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(createForgotPasswordSchema(messages)),
    defaultValues: { email },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    sendCodeMutation.mutate(values.email, {
      onSuccess: () => onSent(values.email),
    });
  };

  return (
    <AuthCard
      title={auth.forgotTitle}
      text={auth.forgotText}
      footer={<BackToSignIn />}
    >
      {hasExpired && sendCodeMutation.isIdle && (
        <Alert variant="warning" title={auth.resetExpiredTitle}>
          {auth.resetExpiredText}
        </Alert>
      )}
      {sendCodeMutation.isError && (
        <Alert variant="destructive" title={auth.sendCodeFailed}>
          {getApiErrorMessage(
            sendCodeMutation.error,
            auth.tryLater,
            apiErrors
          )}
        </Alert>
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
          <SubmitButton isPending={sendCodeMutation.isPending}>
            {auth.sendCode}
          </SubmitButton>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}

type Step =
  | { name: "email"; hasExpired: boolean }
  | { name: "code" }
  | { name: "password"; token: string }
  | { name: "done" };

/** All steps are in one page, so the email and the token never get into the address. */
export function ForgotPasswordView() {
  const { auth } = useMessages();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>({ name: "email", hasExpired: false });

  switch (step.name) {
    case "email":
      return (
        <EmailStep
          email={email}
          hasExpired={step.hasExpired}
          onSent={(sentTo) => {
            setEmail(sentTo);
            setStep({ name: "code" });
          }}
        />
      );
    case "code":
      return (
        <AuthCard
          title={auth.checkEmail}
          text={
            <>
              {auth.ifAccount(email)}
              <br />
              {auth.noEmail}{" "}
              <Button
                type="button"
                variant="link"
                className="h-auto p-0"
                onClick={() => setStep({ name: "email", hasExpired: false })}
              >
                {auth.changeAddress}
              </Button>
              .
            </>
          }
          hasMailIcon
          footer={<BackToSignIn />}
        >
          <CodeForm
            email={email}
            type="forgot"
            submitLabel={auth.continueButton}
            onVerified={(token) => setStep({ name: "password", token })}
          />
        </AuthCard>
      );
    case "password":
      return (
        <ResetPasswordForm
          token={step.token}
          onExpired={() => setStep({ name: "email", hasExpired: true })}
          onSaved={() => setStep({ name: "done" })}
        />
      );
    case "done":
      return (
        <AuthDone
          title={auth.passwordChangedTitle}
          text={auth.passwordChangedText}
          signInRoute={ROUTES.LOGIN}
        />
      );
  }
}
