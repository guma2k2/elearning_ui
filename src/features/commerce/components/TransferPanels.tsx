import { Clock, Info, Loader2 } from "lucide-react";
import { CopyableFacts } from "@/components/CopyableFacts";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TransferQr } from "@/features/commerce/components/TransferQr";
import { useMessages } from "@/i18n/LanguageProvider";
import type { TransferDetails } from "@/types/payment";
import { formatCurrency, formatDuration } from "@/utils/format";

interface TransferPanelsProps {
  orderId: string;
  details: TransferDetails;
  secondsLeft: number;
  isOpeningVnPay: boolean;
  vnPayError?: string;
  onOpenVnPay: () => void;
}

/** Everything a student needs to send the money, while there is time. */
export function TransferPanels({
  orderId,
  details,
  secondsLeft,
  isOpeningVnPay,
  vnPayError,
  onOpenVnPay,
}: TransferPanelsProps) {
  const { transfer: texts } = useMessages();
  const { accountName, accountNumber, amount, bank, content } = details;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-warning-subtle p-4 text-warning-subtle-foreground">
        <Clock className="h-[18px] w-[18px] shrink-0" aria-hidden />
        <p role="status" className="min-w-0 flex-1 basis-48">
          {texts.waiting}
        </p>
        <strong role="timer" className="font-semibold tabular-nums">
          {texts.timeLeft(formatDuration(secondsLeft))}
        </strong>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="flex flex-col items-center gap-4 rounded-xl border p-6">
          <h2 className="text-lg font-semibold">{texts.scan}</h2>
          <TransferQr orderId={orderId} content={content} />
        </section>
        <section className="flex min-w-0 flex-col gap-4 rounded-xl border p-6">
          <h2 className="text-lg font-semibold">{texts.enterDetails}</h2>
          <CopyableFacts
            facts={[
              { name: texts.bank, value: bank },
              {
                name: texts.accountNumber,
                value: accountNumber,
                copy: accountNumber,
              },
              { name: texts.accountName, value: accountName },
              {
                name: texts.amount,
                value: formatCurrency(amount),
                copy: String(amount),
              },
              {
                name: texts.note,
                value: content,
                copy: content,
                isHighlighted: true,
              },
            ]}
          />
          <p className="flex gap-2.5 rounded-lg bg-muted p-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold">{texts.keepTitle}</strong>{" "}
              {texts.keepText}
            </span>
          </p>
        </section>
      </div>

      <div className="space-y-2 text-muted-foreground">
        <p>{texts.afterwards}</p>
        <p>
          {texts.otherWayHint}{" "}
          <Button
            type="button"
            variant="link"
            className="h-11 px-0"
            disabled={isOpeningVnPay}
            onClick={onOpenVnPay}
          >
            {isOpeningVnPay && <Loader2 className="h-4 w-4 animate-spin" />}
            {texts.otherWay}
          </Button>
        </p>
      </div>
      {vnPayError && <Alert variant="destructive" title={vnPayError} />}
    </>
  );
}
