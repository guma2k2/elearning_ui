import { RegisterForm } from "@/features/auth/components/RegisterForm";

interface RegisterPageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { redirect } = await searchParams;
  return (
    <RegisterForm
      redirectTo={Array.isArray(redirect) ? redirect[0] : redirect}
    />
  );
}
