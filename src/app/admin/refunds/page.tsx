import { RefundsView } from "@/features/admin/components/refunds/RefundsView";
import { getPageParam, type SearchParams } from "@/utils/listParams";

interface AdminRefundsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminRefundsPage({
  searchParams,
}: AdminRefundsPageProps) {
  return <RefundsView pageNum={getPageParam(await searchParams)} />;
}
