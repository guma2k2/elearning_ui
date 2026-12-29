import { PayoutsView } from "@/features/admin/components/payouts/PayoutsView";
import {
  getPayoutMonths,
  parsePayoutFilters,
} from "@/features/admin/payoutFilters";
import type { SearchParams } from "@/utils/listParams";

interface AdminPayoutsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminPayoutsPage({
  searchParams,
}: AdminPayoutsPageProps) {
  const params = await searchParams;
  const months = getPayoutMonths(new Date());
  return (
    <PayoutsView
      filters={parsePayoutFilters(params, months)}
      months={months}
    />
  );
}
