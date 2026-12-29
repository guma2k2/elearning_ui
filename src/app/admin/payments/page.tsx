import { redirect } from "next/navigation";
import { PaymentsView } from "@/features/admin/components/payments/PaymentsView";
import {
  findPaymentKindRoute,
  parsePaymentFilters,
} from "@/features/admin/paymentFilters";
import type { SearchParams } from "@/utils/listParams";

interface AdminPaymentsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminPaymentsPage({
  searchParams,
}: AdminPaymentsPageProps) {
  const params = await searchParams;
  const kindRoute = findPaymentKindRoute(params);
  if (kindRoute) redirect(kindRoute);
  return <PaymentsView filters={parsePaymentFilters(params)} />;
}
