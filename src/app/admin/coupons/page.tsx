import { CouponsView } from "@/features/admin/components/coupons/CouponsView";
import { getPageParam, type SearchParams } from "@/utils/listParams";

interface AdminCouponsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminCouponsPage({
  searchParams,
}: AdminCouponsPageProps) {
  return <CouponsView pageNum={getPageParam(await searchParams)} />;
}
