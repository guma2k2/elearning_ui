import { notFound } from "next/navigation";
import { CourseCheckView } from "@/features/admin/components/review/CourseCheckView";

interface CourseCheckPageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseCheckPage({
  params,
}: CourseCheckPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }
  return <CourseCheckView courseId={courseId} />;
}
