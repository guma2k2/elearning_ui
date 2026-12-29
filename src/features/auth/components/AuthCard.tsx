import type { ReactNode } from "react";
import Link from "next/link";
import { Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";

interface AuthCardProps {
  title: string;
  text: ReactNode;
  /** Marks the steps that wait for an email. */
  hasMailIcon?: boolean;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({
  title,
  text,
  hasMailIcon = false,
  footer,
  children,
}: AuthCardProps) {
  return (
    <Card className="flex flex-col gap-5 p-6 text-sm sm:p-8">
      {hasMailIcon && (
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary">
          <Mail className="h-6 w-6" aria-hidden />
        </span>
      )}
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="wrap-anywhere text-muted-foreground">{text}</p>
      </div>
      {children}
      <p className="text-center">{footer}</p>
    </Card>
  );
}

interface AuthLinkProps {
  href: string;
  children: ReactNode;
}

export function AuthLink({ href, children }: AuthLinkProps) {
  return (
    <Link
      href={href}
      className="font-medium text-primary underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}

export function BackToSignIn() {
  const { auth } = useMessages();
  return <AuthLink href={ROUTES.LOGIN}>{auth.backToSignIn}</AuthLink>;
}

interface AuthDoneProps {
  title: string;
  text: string;
  signInRoute: string;
}

export function AuthDone({ title, text, signInRoute }: AuthDoneProps) {
  const { common } = useMessages();

  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center sm:px-8">
      <span className="mb-2 grid h-18 w-18 place-items-center rounded-xl bg-success-subtle text-success">
        <Check className="h-8 w-8" aria-hidden />
      </span>
      <div role="status" className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{text}</p>
      </div>
      <Button size="lg" className="mt-4" asChild>
        <Link href={signInRoute}>{common.signIn}</Link>
      </Button>
    </Card>
  );
}
