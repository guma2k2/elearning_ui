import { notFound } from "next/navigation";
import { CourseDetailView } from "@/features/catalog/components/CourseDetailView";

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CourseDetailPage({
  params,
}: CourseDetailPageProps) {
  const { courseId } = await params;
  const parsedId = Number(courseId);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    notFound();
  }
  return <CourseDetailView courseId={parsedId} />;
}
