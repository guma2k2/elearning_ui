import { notFound } from "next/navigation";
import { CourseEditView } from "@/features/admin/components/CourseEditView";

interface CourseEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminCourseEditPage({
  params,
}: CourseEditPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }
  return <CourseEditView courseId={courseId} />;
}
