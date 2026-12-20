"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProcessVnPayCallbackMutation } from "@/features/commerce/api/commerceApi";
import type { PaymentCallbackPost } from "@/types/payment";
import { ROUTES } from "@/utils/constants";

interface VnPayCallbackViewProps {
  payment: PaymentCallbackPost;
  responseCode: string;
}

export function VnPayCallbackView({
  payment,
  responseCode,
}: VnPayCallbackViewProps) {
  const processMutation = useProcessVnPayCallbackMutation();
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    processMutation.mutate({ payment, responseCode });
  }, [payment, processMutation, responseCode]);

  const isSuccess =
    responseCode === "00" &&
    processMutation.isSuccess &&
    processMutation.data.success;

  return (
    <div className="mx-auto flex max-w-lg items-center justify-center px-4 py-20">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          {processMutation.isPending || processMutation.isIdle ? (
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
          ) : isSuccess ? (
            <>
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <h1 className="text-2xl font-bold">Payment successful</h1>
              <p className="text-sm text-muted-foreground">
                Order ID: <strong>#{payment.orderId}</strong>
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
              <AlertCircle className="h-12 w-12 text-destructive" />
              <h1 className="text-2xl font-bold">Payment failed</h1>
              <p className="text-sm text-muted-foreground">
                We could not complete your transaction for order{" "}
                <strong>#{payment.orderId}</strong>.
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
