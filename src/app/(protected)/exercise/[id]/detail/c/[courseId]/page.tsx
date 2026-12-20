import { notFound } from "next/navigation";
import { ExerciseDetailView } from "@/features/classroom/components/ExerciseDetailView";

interface ExerciseDetailPageProps {
  params: Promise<{ id: string; courseId: string }>;
}

export default async function ExerciseDetailPage({
  params,
}: ExerciseDetailPageProps) {
  const { id, courseId } = await params;
  const exerciseId = Number(id);
  const parsedCourseId = Number(courseId);
  if (
    !Number.isInteger(exerciseId) ||
    exerciseId <= 0 ||
    !Number.isInteger(parsedCourseId) ||
    parsedCourseId <= 0
  ) {
    notFound();
  }
  return (
    <ExerciseDetailView exerciseId={exerciseId} courseId={parsedCourseId} />
  );
}
