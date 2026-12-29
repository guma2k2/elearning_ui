import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { EnglishContent } from "@/i18n/EnglishContent";
import { getServerSession } from "@/lib/authCookies";
import { ROUTES, isAdminRole } from "@/utils/constants";

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await getServerSession();
  if (!session.authenticated || !session.user) {
    redirect(ROUTES.LOGIN);
  }
  if (!isAdminRole(session.user.role)) {
    redirect(ROUTES.FORBIDDEN);
  }

  return (
    <EnglishContent>
      <AdminShell user={session.user}>{children}</AdminShell>
    </EnglishContent>
  );
}
