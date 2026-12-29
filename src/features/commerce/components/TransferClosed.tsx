import { Clock, X } from "lucide-react";
import {
  ResultLink,
  ResultPanel,
} from "@/features/commerce/components/PaymentResult";
import { useHasCoursesInCart } from "@/features/commerce/hooks/useHasCoursesInCart";
import { useMessages } from "@/i18n/LanguageProvider";
import type { OrderFailureCode } from "@/types/order";
import { ROUTES } from "@/utils/constants";

/** The time is over. A transfer that is still on its way completes the order. */
export function TransferExpired() {
  const { checkout, header, transfer } = useMessages();
  const hasCoursesInCart = useHasCoursesInCart(true);

  return (
    <ResultPanel
      icon={Clock}
      iconClassName="bg-warning-subtle text-warning"
      title={transfer.expiredTitle}
      text={transfer.alreadySent}
      note={transfer.notSent}
    >
      {hasCoursesInCart && (
        <ResultLink href={ROUTES.CART}>{checkout.backToCart}</ResultLink>
      )}
      <ResultLink href={ROUTES.PURCHASE_HISTORY} isSecondary={hasCoursesInCart}>
        {header.purchaseHistory}
      </ResultLink>
    </ResultPanel>
  );
}

interface TransferRefusedProps {
  failureCode: OrderFailureCode | null;
}

/** The order ended in another way than by its time. */
export function TransferRefused({ failureCode }: TransferRefusedProps) {
  const { header, orders, transfer } = useMessages();

  return (
    <ResultPanel
      icon={X}
      iconClassName="bg-destructive-subtle text-destructive"
      title={transfer.closedTitle}
      text={failureCode ? orders.failures[failureCode] : transfer.alreadySent}
      note={failureCode ? transfer.alreadySent : undefined}
    >
      <ResultLink href={ROUTES.PURCHASE_HISTORY}>
        {header.purchaseHistory}
      </ResultLink>
    </ResultPanel>
  );
}
