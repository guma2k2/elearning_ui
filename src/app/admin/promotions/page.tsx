import { PromotionsView } from "@/features/admin/components/promotions/PromotionsView";
import { getPageParam, type SearchParams } from "@/utils/listParams";

interface AdminPromotionsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminPromotionsPage({
  searchParams,
}: AdminPromotionsPageProps) {
  return <PromotionsView pageNum={getPageParam(await searchParams)} />;
}
