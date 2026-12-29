import { DashboardView } from "@/features/admin/components/dashboard/DashboardView";
import { TeachDashboardView } from "@/features/teach/components/TeachDashboardView";
import { getServerSession } from "@/lib/authCookies";
import { ROLES } from "@/utils/constants";

export default async function DashboardPage() {
  const { user } = await getServerSession();
  return user?.role === ROLES.INSTRUCTOR ? (
    <TeachDashboardView />
  ) : (
    <DashboardView />
  );
}
