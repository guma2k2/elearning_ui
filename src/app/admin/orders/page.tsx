import { OrdersView } from "@/features/admin/components/orders/OrdersView";
import { parseOrderFilters } from "@/features/admin/orderFilters";
import type { SearchParams } from "@/utils/listParams";

interface AdminOrdersPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  return <OrdersView filters={parseOrderFilters(await searchParams)} />;
}
