import { AdminProfileView } from "@/features/admin/components/AdminProfileView";
import { TeachSettingsView } from "@/features/teach/components/TeachSettingsView";
import { EnglishContent } from "@/i18n/EnglishContent";
import { getServerSession } from "@/lib/authCookies";
import { ROLES } from "@/utils/constants";

export default async function ProfilePage() {
  const { user } = await getServerSession();
  if (user?.role === ROLES.INSTRUCTOR) {
    return <TeachSettingsView />;
  }

  return (
    <EnglishContent>
      <AdminProfileView />
    </EnglishContent>
  );
}
