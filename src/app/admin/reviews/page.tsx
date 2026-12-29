import { ReviewsView } from "@/features/admin/components/reviews/ReviewsView";
import { parseReviewFilters } from "@/features/admin/reviewFilters";
import type { SearchParams } from "@/utils/listParams";

interface AdminReviewsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminReviewsPage({
  searchParams,
}: AdminReviewsPageProps) {
  return <ReviewsView filters={parseReviewFilters(await searchParams)} />;
}
