import { EarningsView } from "@/features/teach/components/earnings/EarningsView";
import { parseEarningsFilters } from "@/features/teach/earningsFilters";
import type { SearchParams } from "@/utils/listParams";

interface EarningsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function EarningsPage({
  searchParams,
}: EarningsPageProps) {
  return <EarningsView filters={parseEarningsFilters(await searchParams)} />;
}
