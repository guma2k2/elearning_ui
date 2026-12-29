"use client";

import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useOrderStatusQuery,
  useTransferQuery,
} from "@/features/commerce/api/transferApi";
import { CommercePage } from "@/features/commerce/components/CommercePage";
import {
  OrderMissing,
  PaymentChecking,
  PaymentReceived,
  PaymentUnderReview,
  ResultPage,
} from "@/features/commerce/components/PaymentResult";
import {
  TransferExpired,
  TransferRefused,
} from "@/features/commerce/components/TransferClosed";
import { TransferPanels } from "@/features/commerce/components/TransferPanels";
import { useOpenVnPay } from "@/features/commerce/hooks/useOpenVnPay";
import { useSecondsLeft } from "@/features/commerce/hooks/useSecondsLeft";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { OrderStatusResponse } from "@/types/order";
import { ORDER_STATUS } from "@/utils/constants";

function OrderResult({ status, failureCode }: OrderStatusResponse) {
  if (status === ORDER_STATUS.SUCCESS) return <PaymentReceived />;
  if (failureCode === "UNDER_REVIEW") return <PaymentUnderReview />;
  if (failureCode === "EXPIRED") return <TransferExpired />;
  return <TransferRefused failureCode={failureCode} />;
}

export function TransferView({ orderId }: { orderId: string }) {
  const { apiErrors, checkout, transfer } = useMessages();
  const statusQuery = useOrderStatusQuery(orderId);
  const order = statusQuery.data;
  const isWaiting = order?.status === ORDER_STATUS.PENDING;
  const detailsQuery = useTransferQuery(orderId, isWaiting);
  const details = detailsQuery.data;
  const secondsLeft = useSecondsLeft(details?.endsAt);
  const vnPay = useOpenVnPay();
  const [vnPayError, setVnPayError] = useState<string>();

  const openVnPay = () => {
    setVnPayError(undefined);
    vnPay.open(orderId, (error) => {
      setVnPayError(
        getApiErrorMessage(error, checkout.payPageFailed, apiErrors)
      );
      void statusQuery.refetch();
    });
  };

  if (
    getApiErrorCode(statusQuery.error) === API_ERROR_CODES.ORDER_NOT_FOUND
  ) {
    return <OrderMissing />;
  }
  if (order && !isWaiting) {
    return (
      <ResultPage>
        <OrderResult {...order} />
      </ResultPage>
    );
  }

  // The order needs a moment to change after its payment did.
  const detailsErrorCode = getApiErrorCode(detailsQuery.error);
  if (
    detailsErrorCode === API_ERROR_CODES.ORDER_EXPIRED ||
    (details && secondsLeft === 0)
  ) {
    return (
      <ResultPage>
        <TransferExpired />
      </ResultPage>
    );
  }
  if (detailsErrorCode === API_ERROR_CODES.PAYMENT_ALREADY_PROCESSED) {
    return (
      <ResultPage>
        <PaymentChecking />
      </ResultPage>
    );
  }

  const failedQuery = [statusQuery, detailsQuery].find(
    ({ isLoadingError }) => isLoadingError
  );

  const renderContent = () => {
    if (failedQuery) {
      return (
        <LoadErrorAlert
          title={transfer.loadFailed}
          onRetry={failedQuery.refetch}
        />
      );
    }
    if (!details) {
      return (
        <>
          <Skeleton className="h-14 rounded-lg" />
          <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            <Skeleton className="h-[430px] rounded-xl" />
            <Skeleton className="h-[430px] rounded-xl" />
          </div>
        </>
      );
    }
    return (
      <TransferPanels
        orderId={orderId}
        details={details}
        secondsLeft={secondsLeft}
        isOpeningVnPay={vnPay.isOpening}
        vnPayError={vnPayError}
        onOpenVnPay={openVnPay}
      />
    );
  };

  return (
    <CommercePage title={transfer.title}>{renderContent()}</CommercePage>
  );
}
