import { UpdatePasswordForm } from "@/features/auth/components/UpdatePasswordForm";

interface PasswordConfirmPageProps {
  searchParams: Promise<{ email?: string | string[] }>;
}

export default async function PasswordConfirmPage({
  searchParams,
}: PasswordConfirmPageProps) {
  const { email } = await searchParams;
  const encryptedEmail = (Array.isArray(email) ? email[0] : email) ?? "";
  return <UpdatePasswordForm encryptedEmail={encryptedEmail} />;
}
