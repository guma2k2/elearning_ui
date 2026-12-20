import { notFound } from "next/navigation";
import { ClassroomListView } from "@/features/classroom/components/ClassroomListView";

interface CourseClassroomsPageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CourseClassroomsPage({
  params,
}: CourseClassroomsPageProps) {
  const { courseId } = await params;
  const parsedCourseId = Number(courseId);
  if (!Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
    notFound();
  }
  return <ClassroomListView courseId={parsedCourseId} />;
}
