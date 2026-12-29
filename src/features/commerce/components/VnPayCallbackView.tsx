"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useVnPayCallbackQuery } from "@/features/commerce/api/commerceApi";
import { useCartQuery } from "@/hooks/useCartQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

interface ResultPanelProps {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  text: string;
  children?: ReactNode;
}

function ResultPanel({
  icon: Icon,
  iconClassName,
  title,
  text,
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

function ResultLink({ href, isSecondary, children }: ResultLinkProps) {
  return (
    <Button size="lg" variant={isSecondary ? "outline" : "default"} asChild>
      <Link href={href}>{children}</Link>
    </Button>
  );
}

interface VnPayCallbackViewProps {
  queryString: string;
}

export function VnPayCallbackView({ queryString }: VnPayCallbackViewProps) {
  const { checkout, common, header, paymentResult } = useMessages();
  const isStudent = useIsStudent();
  const callbackQuery = useVnPayCallbackQuery(queryString);
  const errorCode = getApiErrorCode(callbackQuery.error);
  const isFailed = errorCode === API_ERROR_CODES.PAYMENT_FAILED;
  // After "Buy now" the course is not in the cart.
  const { data: cartItems = [] } = useCartQuery({
    enabled: isStudent && isFailed,
    refetchOnMount: "always",
  });
  const hasCoursesInCart = cartItems.some(
    (item) => !item.buyLater && item.availability === "AVAILABLE"
  );

  const renderResult = () => {
    if (callbackQuery.isPending) {
      return (
        <ResultPanel
          icon={Clock}
          iconClassName="bg-muted"
          title={paymentResult.checkingTitle}
          text={paymentResult.checkingText}
        />
      );
    }
    if (callbackQuery.isSuccess) {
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
    if (isFailed) {
      return (
        <ResultPanel
          icon={X}
          iconClassName="bg-destructive-subtle text-destructive"
          title={paymentResult.failedTitle}
          text={
            hasCoursesInCart
              ? `${paymentResult.failedText} ${paymentResult.stillInCart}`
              : paymentResult.failedText
          }
        >
          {hasCoursesInCart && (
            <ResultLink href={ROUTES.CART}>{checkout.backToCart}</ResultLink>
          )}
          <ResultLink
            href={ROUTES.PURCHASE_HISTORY}
            isSecondary={hasCoursesInCart}
          >
            {header.purchaseHistory}
          </ResultLink>
        </ResultPanel>
      );
    }
    if (errorCode === API_ERROR_CODES.PAYMENT_UNDER_REVIEW) {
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
    return (
      <ResultPanel
        icon={TriangleAlert}
        iconClassName="bg-warning-subtle text-warning"
        title={paymentResult.unknownTitle}
        text={paymentResult.unknownText}
      >
        <ResultLink href={ROUTES.PURCHASE_HISTORY}>
          {header.purchaseHistory}
        </ResultLink>
        <ResultLink href={ROUTES.HOME} isSecondary>
          {common.backToHome}
        </ResultLink>
      </ResultPanel>
    );
  };

  return (
    <div
      role="status"
      className="mx-auto flex max-w-[520px] flex-col items-center gap-3 px-6 py-16 text-center lg:py-28"
    >
      {renderResult()}
    </div>
  );
}
