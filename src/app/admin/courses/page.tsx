import { AdminCoursesView } from "@/features/admin/components/courses/AdminCoursesView";
import { parseAdminCourseFilters } from "@/features/admin/courseFilters";
import { TeachCoursesView } from "@/features/teach/components/TeachCoursesView";
import { parseCourseFilters } from "@/features/teach/courseFilters";
import { getServerSession } from "@/lib/authCookies";
import { ROLES } from "@/utils/constants";
import type { SearchParams } from "@/utils/listParams";

interface CoursesPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { user } = await getServerSession();
  const params = await searchParams;
  if (user?.role === ROLES.ADMIN) {
    return <AdminCoursesView filters={parseAdminCourseFilters(params)} />;
  }
  return <TeachCoursesView filters={parseCourseFilters(params)} />;
}
