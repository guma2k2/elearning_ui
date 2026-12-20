import { notFound } from "next/navigation";
import { ClassroomDetailView } from "@/features/classroom/components/ClassroomDetailView";

interface ClassroomDetailPageProps {
  params: Promise<{ id: string; courseId: string }>;
}

export default async function ClassroomDetailPage({
  params,
}: ClassroomDetailPageProps) {
  const { id, courseId } = await params;
  const classroomId = Number(id);
  const parsedCourseId = Number(courseId);
  if (
    !Number.isInteger(classroomId) ||
    classroomId <= 0 ||
    !Number.isInteger(parsedCourseId) ||
    parsedCourseId <= 0
  ) {
    notFound();
  }
  return (
    <ClassroomDetailView classroomId={classroomId} courseId={parsedCourseId} />
  );
}
