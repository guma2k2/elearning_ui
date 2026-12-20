import { notFound } from "next/navigation";
import { VerifyEmailForm } from "@/features/auth/components/VerifyEmailForm";
import type { VerifyType } from "@/types/auth";

interface VerifyPageProps {
  params: Promise<{ email: string; type: string }>;
}

function isVerifyType(value: string): value is VerifyType {
  return value === "register" || value === "forgot";
}

export default async function VerifyPage({ params }: VerifyPageProps) {
  const { email, type } = await params;
  if (!isVerifyType(type)) {
    notFound();
  }
  return <VerifyEmailForm email={decodeURIComponent(email)} type={type} />;
}
