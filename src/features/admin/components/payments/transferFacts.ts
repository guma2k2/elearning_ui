import type { Fact } from "@/components/CopyableFacts";
import type { Messages } from "@/i18n/en";
import type { UnmatchedTransfer } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

export function getTransferFacts(
  { amount, content, orderId, referenceCode }: UnmatchedTransfer,
  { orders, payments }: Messages["admin"]
): Fact[] {
  const facts: Fact[] = [
    {
      name: payments.amount,
      value: formatCurrency(amount),
      copy: String(amount),
    },
  ];
  if (content) {
    facts.push({ name: payments.transferNote, value: content, copy: content });
  }
  if (referenceCode) {
    facts.push({
      name: payments.bankReference,
      value: referenceCode,
      copy: referenceCode,
    });
  }
  if (orderId) {
    facts.push({ name: orders.id, value: orderId, copy: orderId });
  }
  return facts;
}
