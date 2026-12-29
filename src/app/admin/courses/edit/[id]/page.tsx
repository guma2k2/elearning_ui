import { notFound } from "next/navigation";
import { CourseEditor } from "@/features/teach/components/editor/CourseEditor";

interface CourseEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseEditPage({ params }: CourseEditPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }
  return <CourseEditor courseId={courseId} />;
}
