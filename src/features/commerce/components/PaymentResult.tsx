"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

export function ResultPage({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="mx-auto flex max-w-[520px] flex-col items-center gap-3 px-6 py-16 text-center lg:py-28"
    >
      {children}
    </div>
  );
}

interface ResultPanelProps {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  text: string;
  /** A second paragraph. */
  note?: string;
  children?: ReactNode;
}

export function ResultPanel({
  icon: Icon,
  iconClassName,
  title,
  text,
  note,
  children,
}: ResultPanelProps) {
  return (
    <>
      <span
        className={cn(
          "mb-2 grid h-[72px] w-[72px] place-items-center rounded-xl",
          iconClassName
        )}
      >
        <Icon className="h-8 w-8" />
      </span>
      <h1 className="text-balance text-2xl font-bold tracking-tight">
        {title}
      </h1>
      <p className="max-w-[400px] text-pretty text-muted-foreground">{text}</p>
      {note && (
        <p className="max-w-[400px] text-pretty text-muted-foreground">
          {note}
        </p>
      )}
      {children && (
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          {children}
        </div>
      )}
    </>
  );
}

interface ResultLinkProps {
  href: string;
  isSecondary?: boolean;
  children: ReactNode;
}

export function ResultLink({ href, isSecondary, children }: ResultLinkProps) {
  return (
    <Button size="lg" variant={isSecondary ? "outline" : "default"} asChild>
      <Link href={href}>{children}</Link>
    </Button>
  );
}

export function PaymentChecking() {
  const { paymentResult } = useMessages();

  return (
    <ResultPanel
      icon={Clock}
      iconClassName="bg-muted"
      title={paymentResult.checkingTitle}
      text={paymentResult.checkingText}
    />
  );
}

export function PaymentReceived() {
  const { header, paymentResult } = useMessages();

  return (
    <ResultPanel
      icon={Check}
      iconClassName="bg-success-subtle text-success"
      title={paymentResult.successTitle}
      text={paymentResult.successText}
    >
      <ResultLink href={ROUTES.MY_LEARNING}>
        {paymentResult.goToMyLearning}
      </ResultLink>
      <ResultLink href={ROUTES.PURCHASE_HISTORY} isSecondary>
        {header.purchaseHistory}
      </ResultLink>
    </ResultPanel>
  );
}

export function PaymentUnderReview() {
  const { header, paymentResult } = useMessages();

  return (
    <ResultPanel
      icon={Clock}
      iconClassName="bg-warning-subtle text-warning"
      title={paymentResult.reviewTitle}
      text={paymentResult.reviewText}
    >
      <ResultLink href={ROUTES.PURCHASE_HISTORY}>
        {header.purchaseHistory}
      </ResultLink>
    </ResultPanel>
  );
}

export function OrderMissing() {
  const { header, transfer } = useMessages();

  return (
    <ResultPage>
      <ResultPanel
        icon={SearchX}
        iconClassName="bg-muted"
        title={transfer.missingTitle}
        text={transfer.missingText}
      >
        <ResultLink href={ROUTES.PURCHASE_HISTORY}>
          {header.purchaseHistory}
        </ResultLink>
      </ResultPanel>
    </ResultPage>
  );
}
