import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useSendCodeMutation } from "@/features/auth/api/authApi";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorMessage } from "@/types/api";
import { verifyEmailRoute } from "@/utils/constants";

const WARNING_CODES: readonly string[] = [
  "account_not_verified",
  "account_locked",
  "too_many_requests",
  "mfa_challenge_expired",
  "account_changed",
];

interface SignInErrorProps {
  code: string;
  /** Not known after a sign-in with Google or GitHub. */
  email?: string;
  redirectTo?: string;
}

export function SignInError({ code, email, redirectTo }: SignInErrorProps) {
  const router = useRouter();
  const { apiErrors, auth } = useMessages();
  const sendCodeMutation = useSendCodeMutation("register");
  const texts: Partial<Record<string, { title: string; text: string }>> =
    auth.signInErrors;
  const { title, text } = texts[code] ?? {
    title: auth.signInFailed,
    text: auth.tryLater,
  };

  if (code !== API_ERROR_CODES.ACCOUNT_NOT_VERIFIED) {
    return (
      <Alert
        variant={WARNING_CODES.includes(code) ? "warning" : "destructive"}
        title={title}
      >
        {text}
      </Alert>
    );
  }

  if (!email) {
    return (
      <Alert variant="warning" title={title}>
        {auth.notVerifiedSocial}
      </Alert>
    );
  }

  return (
    <>
      <Alert variant="warning" title={title}>
        {text}{" "}
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 font-semibold"
          disabled={sendCodeMutation.isPending}
          onClick={() =>
            sendCodeMutation.mutate(email, {
              onSuccess: () => router.push(verifyEmailRoute(email, redirectTo)),
            })
          }
        >
          {auth.verifyMyEmail}
        </Button>
      </Alert>
      {sendCodeMutation.isError && (
        <Alert variant="destructive" title={auth.sendCodeFailed}>
          {getApiErrorMessage(
            sendCodeMutation.error,
            auth.tryLater,
            apiErrors
          )}
        </Alert>
      )}
    </>
  );
}
