"use client";

import { useState } from "react";
import { GraduationCap } from "lucide-react";
import {
  usePeopleQuery,
  type PeopleFilters,
} from "@/features/admin/api/peopleApi";
import { DeactivateDialog } from "@/features/admin/components/people/DeactivateDialog";
import { PeopleList } from "@/features/admin/components/people/PeopleList";
import { PeopleSection } from "@/features/admin/components/people/PeopleSection";
import { RemoveTwoStepDialog } from "@/features/admin/components/people/RemoveTwoStepDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminStudent } from "@/types/admin";
import { ADMIN_ROUTES } from "@/utils/constants";

export function StudentsView({ filters }: { filters: PeopleFilters }) {
  const { admin } = useMessages();
  const studentsQuery = usePeopleQuery<AdminStudent>("students", filters);
  const [toDeactivate, setToDeactivate] = useState<AdminStudent | null>(null);
  const [toRemoveTwoStep, setToRemoveTwoStep] = useState<AdminStudent | null>(
    null
  );

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">
        {admin.menu.students}
      </h1>
      <PeopleSection
        route={ADMIN_ROUTES.STUDENTS}
        filters={filters}
        query={studentsQuery}
        icon={GraduationCap}
        texts={admin.students}
      >
        {(students) => (
          <PeopleList
            area="students"
            people={students}
            onDeactivate={setToDeactivate}
            onRemoveTwoStep={setToRemoveTwoStep}
          />
        )}
      </PeopleSection>

      {toDeactivate && (
        <DeactivateDialog
          area="students"
          person={toDeactivate}
          onClose={() => setToDeactivate(null)}
        />
      )}
      {toRemoveTwoStep && (
        <RemoveTwoStepDialog
          area="students"
          person={toRemoveTwoStep}
          onClose={() => setToRemoveTwoStep(null)}
        />
      )}
    </div>
  );
}
