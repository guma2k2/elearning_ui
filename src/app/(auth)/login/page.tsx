import { LoginForm } from "@/features/auth/components/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{
    redirect?: string | string[];
    error?: string | string[];
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect, error } = await searchParams;
  return (
    <LoginForm
      redirectTo={Array.isArray(redirect) ? redirect[0] : redirect}
      returnedErrorCode={Array.isArray(error) ? error[0] : error}
    />
  );
}
