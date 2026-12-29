import { PaymentsView } from "@/features/admin/components/payments/PaymentsView";
import { parsePaymentFilters } from "@/features/admin/paymentFilters";
import type { SearchParams } from "@/utils/listParams";

interface AdminPaymentsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminPaymentsPage({
  searchParams,
}: AdminPaymentsPageProps) {
  return <PaymentsView filters={parsePaymentFilters(await searchParams)} />;
}
