import { notFound } from "next/navigation";
import { CourseQuestionsView } from "@/features/admin/components/CourseQuestionsView";

interface CourseQuestionsPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminCourseQuestionsPage({
  params,
}: CourseQuestionsPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }
  return <CourseQuestionsView courseId={courseId} />;
}
