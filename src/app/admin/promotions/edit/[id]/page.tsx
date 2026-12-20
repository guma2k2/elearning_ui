import { notFound } from "next/navigation";
import { AssignPromotionCoursesView } from "@/features/admin/components/AssignPromotionCoursesView";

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
  return <AssignPromotionCoursesView promotionId={promotionId} />;
}
