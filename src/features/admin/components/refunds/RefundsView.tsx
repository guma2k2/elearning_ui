"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  useCheckRefundMutation,
  useRefundsQuery,
} from "@/features/admin/api/paymentsApi";
import { PagedList } from "@/features/admin/components/PagedList";
import { RefundDialog } from "@/features/admin/components/refunds/RefundDialog";
import { RefundList } from "@/features/admin/components/refunds/RefundList";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { PaymentRefund } from "@/types/payment";
import { ADMIN_ROUTES } from "@/utils/constants";
import { pageRoute } from "@/utils/listParams";

export function RefundsView({ pageNum }: { pageNum: number }) {
  const { admin, apiErrors, teach } = useMessages();
  const query = useRefundsQuery(pageNum);
  const checkRefund = useCheckRefundMutation();
  const checkOnce = useSubmitOnce(checkRefund.isPending);
  const [openRefund, setOpenRefund] = useState<PaymentRefund | null>(null);

  const open = (refund: PaymentRefund) =>
    checkOnce(() =>
      checkRefund.mutate(refund, {
        onSuccess: (isWaiting) => {
          if (isWaiting) {
            setOpenRefund(refund);
          } else {
            toast.info(admin.payments.alreadyHandled);
          }
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, teach.tryLater, apiErrors)),
      })
    );

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.refunds}
        </h1>
        <p className="text-muted-foreground">{admin.refunds.intro}</p>
      </div>
      <PagedList
        query={query}
        getPageRoute={(page) => pageRoute(ADMIN_ROUTES.REFUNDS, page)}
        texts={admin.refunds}
      >
        {(refunds) => (
          <RefundList
            refunds={refunds}
            checkedId={
              checkRefund.isPending
                ? checkRefund.variables.paymentId
                : undefined
            }
            onOpen={open}
          />
        )}
      </PagedList>
      {openRefund && (
        <RefundDialog
          refund={openRefund}
          onClose={() => setOpenRefund(null)}
        />
      )}
    </div>
  );
}
