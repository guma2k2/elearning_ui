import { DashboardView } from "@/features/admin/components/DashboardView";
import { TeachDashboardView } from "@/features/teach/components/TeachDashboardView";
import { EnglishContent } from "@/i18n/EnglishContent";
import { getServerSession } from "@/lib/authCookies";
import { ROLES } from "@/utils/constants";

export default async function DashboardPage() {
  const { user } = await getServerSession();
  if (user?.role === ROLES.INSTRUCTOR) {
    return <TeachDashboardView />;
  }

  return (
    <EnglishContent>
      <DashboardView />
    </EnglishContent>
  );
}
