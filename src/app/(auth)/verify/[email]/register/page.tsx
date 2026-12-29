import { VerifyEmailView } from "@/features/auth/components/VerifyEmailView";

interface VerifyEmailPageProps {
  params: Promise<{ email: string }>;
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function VerifyEmailPage({
  params,
  searchParams,
}: VerifyEmailPageProps) {
  const { email } = await params;
  const { redirect } = await searchParams;
  return (
    <VerifyEmailView
      email={decodeURIComponent(email)}
      redirectTo={Array.isArray(redirect) ? redirect[0] : redirect}
    />
  );
}
