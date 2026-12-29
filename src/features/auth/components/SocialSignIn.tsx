import type { ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useSocialLoginMutation } from "@/features/auth/api/authApi";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import { SOCIAL_PROVIDERS, type SocialProvider } from "@/utils/constants";

const PROVIDERS: Record<SocialProvider, { name: string; logo: ReactNode }> = {
  google: {
    name: "Google",
    logo: (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="#4285F4"
          d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.1z"
        />
        <path
          fill="#34A853"
          d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.2V17A11 11 0 0 0 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.2a11 11 0 0 0 0 10z"
        />
        <path
          fill="#EA4335"
          d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.1A11 11 0 0 0 2.2 7l3.6 2.9C6.7 7.3 9.1 5.4 12 5.4z"
        />
      </svg>
    ),
  },
  github: {
    name: "GitHub",
    logo: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
      >
        <path d="M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.3-3.5-1.3-.5-1.2-1.2-1.5-1.2-1.5-.9-.7.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3.1.9.1-.7.4-1.1.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.2.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 1.9v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z" />
      </svg>
    ),
  },
};

export function SocialSignIn() {
  const { apiErrors, auth } = useMessages();
  const { mutate, isPending, error, variables } = useSocialLoginMutation();

  return (
    <>
      <div className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {auth.or}
      </div>
      {error && variables && (
        <Alert
          variant="destructive"
          title={auth.socialFailed(PROVIDERS[variables].name)}
        >
          {getApiErrorMessage(error, auth.tryLater, apiErrors)}
        </Alert>
      )}
      <div className="grid gap-2.5">
        {SOCIAL_PROVIDERS.map((provider) => (
          <Button
            key={provider}
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={() => mutate(provider)}
          >
            {PROVIDERS[provider].logo}
            {auth.continueWith(PROVIDERS[provider].name)}
          </Button>
        ))}
      </div>
    </>
  );
}
