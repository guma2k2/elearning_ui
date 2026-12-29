import { redirect } from "next/navigation";
import { SignInCodeForm } from "@/features/auth/components/SignInCodeForm";
import { getSignInChallenge } from "@/lib/authCookies";
import { ROUTES, withRedirect } from "@/utils/constants";

interface LoginCodePageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function LoginCodePage({
  searchParams,
}: LoginCodePageProps) {
  const { redirect: target } = await searchParams;
  const redirectTo = Array.isArray(target) ? target[0] : target;

  if (!(await getSignInChallenge())) {
    redirect(withRedirect(ROUTES.LOGIN, redirectTo));
  }
  return <SignInCodeForm redirectTo={redirectTo} />;
}
