import { UpdatePasswordForm } from "@/features/auth/components/UpdatePasswordForm";

interface PasswordConfirmPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function PasswordConfirmPage({
  searchParams,
}: PasswordConfirmPageProps) {
  const { token } = await searchParams;
  const resetToken = (Array.isArray(token) ? token[0] : token) ?? "";
  return <UpdatePasswordForm resetToken={resetToken} />;
}
