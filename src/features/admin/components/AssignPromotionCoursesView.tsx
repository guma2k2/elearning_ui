"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import {
  usePromotionCoursesQuery,
  useToggleCoursePromotionMutation,
} from "@/features/admin/api/adminApi";
import type { CourseAssignPromotion } from "@/types/admin";
import { ADMIN_ROUTES } from "@/utils/constants";

export function AssignPromotionCoursesView({
  promotionId,
}: {
  promotionId: number;
}) {
  const coursesQuery = usePromotionCoursesQuery(promotionId);
  const toggleMutation = useToggleCoursePromotionMutation(promotionId);

  const columns: DataTableColumn<CourseAssignPromotion>[] = [
    { key: "id", header: "Course ID", cell: (row) => row.id },
    {
      key: "title",
      header: "Title",
      cell: (row) => row.title,
      className: "font-medium",
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <Badge variant={row.assigned ? "success" : "secondary"}>
          {row.assigned ? "Assigned" : "Not assigned"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      cell: (row) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={toggleMutation.isPending}
          onClick={() =>
            toggleMutation.mutate({ courseId: row.id, assign: !row.assigned })
          }
          aria-label={row.assigned ? "Remove course" : "Assign course"}
        >
          {row.assigned ? (
            <Minus className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </Button>
      ),
    },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-1">
        <Link
          href={ADMIN_ROUTES.PROMOTIONS}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to promotions
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          Assign courses (promotion #{promotionId})
        </h1>
      </div>

      {coursesQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load the courses."
          onRetry={coursesQuery.refetch}
        />
      ) : (
        <DataTable
          label="Courses of the promotion"
          columns={columns}
          rows={coursesQuery.data ?? []}
          getRowKey={(row) => row.id}
          emptyMessage="No courses available."
          isLoading={coursesQuery.isPending}
        />
      )}
    </div>
  );
}
