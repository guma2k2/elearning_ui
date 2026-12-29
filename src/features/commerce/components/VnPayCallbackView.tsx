"use client";

import { TriangleAlert, X } from "lucide-react";
import { useVnPayCallbackQuery } from "@/features/commerce/api/commerceApi";
import {
  PaymentChecking,
  PaymentReceived,
  PaymentUnderReview,
  ResultLink,
  ResultPage,
  ResultPanel,
} from "@/features/commerce/components/PaymentResult";
import { useHasCoursesInCart } from "@/features/commerce/hooks/useHasCoursesInCart";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface VnPayCallbackViewProps {
  queryString: string;
}

export function VnPayCallbackView({ queryString }: VnPayCallbackViewProps) {
  const { checkout, common, header, paymentResult } = useMessages();
  const isStudent = useIsStudent();
  const callbackQuery = useVnPayCallbackQuery(queryString);
  const errorCode = getApiErrorCode(callbackQuery.error);
  const isFailed = errorCode === API_ERROR_CODES.PAYMENT_FAILED;
  const hasCoursesInCart = useHasCoursesInCart(isStudent && isFailed);

  const renderResult = () => {
    if (callbackQuery.isPending) return <PaymentChecking />;
    if (callbackQuery.isSuccess) return <PaymentReceived />;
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
      return <PaymentUnderReview />;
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

  return <ResultPage>{renderResult()}</ResultPage>;
}
