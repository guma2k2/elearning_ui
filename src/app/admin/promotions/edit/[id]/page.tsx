import { notFound } from "next/navigation";
import { PromotionCoursesView } from "@/features/admin/components/promotions/PromotionCoursesView";

interface AssignPromotionPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminAssignPromotionPage({
  params,
}: AssignPromotionPageProps) {
  const { id } = await params;
  const promotionId = Number(id);
  if (!Number.isInteger(promotionId) || promotionId <= 0) {
    notFound();
  }
  return <PromotionCoursesView promotionId={promotionId} />;
}
