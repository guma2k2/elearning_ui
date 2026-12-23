import { notFound } from "next/navigation";
import { OutboundAuthCallback } from "@/features/auth/components/OutboundAuthCallback";
import { SOCIAL_PROVIDERS } from "@/utils/constants";

interface OAuthCallbackPageProps {
  params: Promise<{ provider: string }>;
  searchParams: Promise<{
    code?: string | string[];
    state?: string | string[];
  }>;
}

export default async function OAuthCallbackPage({
  params,
  searchParams,
}: OAuthCallbackPageProps) {
  const { provider } = await params;
  const registrationId = SOCIAL_PROVIDERS.find((item) => item === provider);
  if (!registrationId) {
    notFound();
  }

  const { code, state } = await searchParams;
  return (
    <OutboundAuthCallback
      registrationId={registrationId}
      code={Array.isArray(code) ? code[0] : code}
      state={Array.isArray(state) ? state[0] : state}
    />
  );
}
