"use client";

import { useState } from "react";
import {
  AuthCard,
  AuthDone,
  AuthLink,
} from "@/features/auth/components/AuthCard";
import { CodeForm } from "@/features/auth/components/CodeForm";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES, withRedirect } from "@/utils/constants";

interface VerifyEmailViewProps {
  email: string;
  redirectTo?: string;
}

export function VerifyEmailView({ email, redirectTo }: VerifyEmailViewProps) {
  const { auth } = useMessages();
  const [isVerified, setIsVerified] = useState(false);
  const signInRoute = withRedirect(ROUTES.LOGIN, redirectTo);

  if (isVerified) {
    return (
      <AuthDone
        title={auth.verifiedTitle}
        text={auth.verifiedText}
        signInRoute={signInRoute}
      />
    );
  }

  return (
    <AuthCard
      title={auth.checkEmail}
      text={
        <>
          {auth.enterCodeFor}{" "}
          <strong className="font-semibold text-foreground">{email}</strong>.
        </>
      }
      hasMailIcon
      footer={<AuthLink href={signInRoute}>{auth.backToSignIn}</AuthLink>}
    >
      <CodeForm
        email={email}
        type="register"
        submitLabel={auth.verifyEmail}
        onVerified={() => setIsVerified(true)}
      />
    </AuthCard>
  );
}
