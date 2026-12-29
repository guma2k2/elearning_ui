import { CoursesView } from "@/features/admin/components/CoursesView";
import { TeachCoursesView } from "@/features/teach/components/TeachCoursesView";
import { parseCourseFilters } from "@/features/teach/courseFilters";
import { getServerSession } from "@/lib/authCookies";
import { ROLES } from "@/utils/constants";

interface CoursesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { user } = await getServerSession();
  if (user?.role === ROLES.ADMIN) {
    return <CoursesView />;
  }
  return <TeachCoursesView filters={parseCourseFilters(await searchParams)} />;
}
