import { redirect } from "next/navigation";
import { adminCourseQuestionsRoute } from "@/utils/constants";

interface CourseQuestionsPageProps {
  params: Promise<{ id: string }>;
}

/** Old links lead to the questions in the course editor. */
export default async function CourseQuestionsPage({
  params,
}: CourseQuestionsPageProps) {
  const { id } = await params;
  redirect(adminCourseQuestionsRoute(id));
}
