"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useVnPayCallbackQuery } from "@/features/commerce/api/commerceApi";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface VnPayCallbackViewProps {
  queryString: string;
}

export function VnPayCallbackView({ queryString }: VnPayCallbackViewProps) {
  const callbackQuery = useVnPayCallbackQuery(queryString);
  const errorCode = getApiErrorCode(callbackQuery.error);
  const isRefused = errorCode === API_ERROR_CODES.PAYMENT_FAILED;
  const isUnderReview = errorCode === API_ERROR_CODES.PAYMENT_UNDER_REVIEW;

  return (
    <div className="mx-auto flex max-w-lg items-center justify-center px-4 py-20">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          {callbackQuery.isPending ? (
            <div
              className="flex w-full flex-col items-center gap-4"
              aria-busy="true"
              aria-label="Confirming payment"
            >
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-7 w-52" />
              <Skeleton className="h-4 w-40" />
              <div className="mt-2 flex justify-center gap-3">
                <Skeleton className="h-10 w-36 rounded-md" />
                <Skeleton className="h-10 w-32 rounded-md" />
              </div>
            </div>
          ) : callbackQuery.isSuccess ? (
            <>
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <h1 className="text-2xl font-bold">Payment successful</h1>
              <p className="text-sm text-muted-foreground">
                Your course will appear in My learning in a moment.
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link href={ROUTES.MY_LEARNING}>Go to My learning</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href={ROUTES.PURCHASE_HISTORY}>Purchase history</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              {isUnderReview ? (
                <Clock className="h-12 w-12 text-muted-foreground" />
              ) : (
                <AlertCircle className="h-12 w-12 text-destructive" />
              )}
              <h1 className="text-2xl font-bold">
                {isUnderReview
                  ? "Your payment is being checked"
                  : isRefused
                    ? "Payment failed"
                    : "Payment not confirmed"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isUnderReview
                  ? "Please wait and do not pay again. The result will appear in your purchase history."
                  : isRefused
                    ? "The payment was cancelled or refused. To try again, please create a new order."
                    : getApiErrorMessage(
                        callbackQuery.error,
                        "We could not confirm this payment. Check your purchase history before paying again."
                      )}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link href={ROUTES.PURCHASE_HISTORY}>Purchase history</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href={ROUTES.HOME}>Back to home</Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
