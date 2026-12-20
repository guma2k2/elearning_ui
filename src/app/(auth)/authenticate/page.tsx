import { OutboundAuthCallback } from "@/features/auth/components/OutboundAuthCallback";

interface AuthenticatePageProps {
  searchParams: Promise<{ code?: string | string[] }>;
}

export default async function AuthenticatePage({
  searchParams,
}: AuthenticatePageProps) {
  const { code } = await searchParams;
  const authCode = Array.isArray(code) ? code[0] : code;
  return <OutboundAuthCallback code={authCode} />;
}
