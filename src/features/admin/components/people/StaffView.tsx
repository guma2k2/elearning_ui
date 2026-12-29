"use client";

import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  usePeopleQuery,
  type PeopleFilters,
} from "@/features/admin/api/peopleApi";
import { DeactivateDialog } from "@/features/admin/components/people/DeactivateDialog";
import { DeleteStaffDialog } from "@/features/admin/components/people/DeleteStaffDialog";
import { PeopleList } from "@/features/admin/components/people/PeopleList";
import { PeopleSection } from "@/features/admin/components/people/PeopleSection";
import { RemoveTwoStepDialog } from "@/features/admin/components/people/RemoveTwoStepDialog";
import { StaffDialog } from "@/features/admin/components/people/StaffDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminUser } from "@/types/admin";
import { ADMIN_ROUTES } from "@/utils/constants";

type OpenDialog =
  | { kind: "form"; user?: AdminUser }
  | { kind: "deactivate" | "removeTwoStep" | "delete"; user: AdminUser };

export function StaffView({ filters }: { filters: PeopleFilters }) {
  const { admin } = useMessages();
  const staffQuery = usePeopleQuery<AdminUser>("users", filters);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.staff}
        </h1>
        <Button type="button" onClick={() => setDialog({ kind: "form" })}>
          <Plus className="h-4 w-4" />
          {admin.staff.new}
        </Button>
      </div>
      <PeopleSection
        route={ADMIN_ROUTES.USERS}
        filters={filters}
        query={staffQuery}
        icon={Users}
        texts={admin.staff}
      >
        {(users) => (
          <PeopleList
            area="users"
            people={users}
            onEdit={(user) => setDialog({ kind: "form", user })}
            onDeactivate={(user) => setDialog({ kind: "deactivate", user })}
            onRemoveTwoStep={(user) =>
              setDialog({ kind: "removeTwoStep", user })
            }
            onDelete={(user) => setDialog({ kind: "delete", user })}
          />
        )}
      </PeopleSection>

      {dialog?.kind === "form" && (
        <StaffDialog user={dialog.user} onClose={closeDialog} />
      )}
      {dialog?.kind === "deactivate" && (
        <DeactivateDialog
          area="users"
          person={dialog.user}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "removeTwoStep" && (
        <RemoveTwoStepDialog
          area="users"
          person={dialog.user}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "delete" && (
        <DeleteStaffDialog user={dialog.user} onClose={closeDialog} />
      )}
    </div>
  );
}
