import { notFound } from "next/navigation";
import { CourseQuestionsView } from "@/features/admin/components/CourseQuestionsView";
import { EnglishContent } from "@/i18n/EnglishContent";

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
  return (
    <EnglishContent>
      <CourseQuestionsView courseId={courseId} />
    </EnglishContent>
  );
}
