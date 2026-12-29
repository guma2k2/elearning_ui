"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Ellipsis,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { FormInput, FormSelect } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/DropdownMenu";
import { useDeleteCourseMutation } from "@/features/admin/api/adminApi";
import { CourseCreateDialog } from "@/features/admin/components/CourseCreateDialog";
import { PagedTable } from "@/features/admin/components/PagedTable";
import { PublicationBadge } from "@/features/admin/components/StatusBadges";
import {
  statusSearchFilterSchema,
  type StatusSearchFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import { useStaffCoursesQuery } from "@/hooks/useStaffCoursesQuery";
import type { AdminCourse } from "@/types/course";
import {
  COURSE_STATUSES,
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
} from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

const PAGE_SIZE = 10;

export function CoursesView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<AdminCourse | null>(null);

  const coursesQuery = useStaffCoursesQuery({
    pageNum,
    pageSize: PAGE_SIZE,
    keyword,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });
  const deleteMutation = useDeleteCourseMutation();

  const filterForm = useForm<StatusSearchFilterValues>({
    resolver: zodResolver(statusSearchFilterSchema),
    defaultValues: { keyword: "", status: "ALL" },
  });

  const columns: DataTableColumn<AdminCourse>[] = [
    { key: "id", header: "ID", cell: (row) => row.id },
    {
      key: "title",
      header: "Title",
      cell: (row) => row.title,
      className: "max-w-xs truncate font-medium",
    },
    {
      key: "instructor",
      header: "Instructor",
      cell: (row) => row.createdBy,
      className: "text-muted-foreground",
    },
    {
      key: "price",
      header: "Price",
      cell: (row) => (row.free ? "Free" : formatCurrency(row.price)),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <PublicationBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <DropdownMenu
          label={`Actions for ${row.title}`}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              aria-label={`Actions for ${row.title}`}
            >
              <Ellipsis className="h-4 w-4" />
            </Button>
          }
        >
          <DropdownMenuItem asChild>
            <Link href={adminCourseEditRoute(row.id)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={adminCourseQuestionsRoute(row.id)}>
              <MessageSquare className="h-4 w-4" />
              Q&amp;A
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onClick={() => setToDelete(row)}>
            <Trash2 className="h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Courses management
        </h1>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New course
        </Button>
      </div>

      <form
        onSubmit={filterForm.handleSubmit((values) => {
          setPageNum(0);
          setKeyword(values.keyword.trim());
          setStatusFilter(values.status);
        })}
        className="flex flex-wrap items-start gap-2"
      >
        <div className="w-full max-w-xs">
          <FormInput
            control={filterForm.control}
            name="keyword"
            placeholder="Search courses..."
            aria-label="Search courses"
          />
        </div>
        <div className="w-44">
          <FormSelect
            control={filterForm.control}
            name="status"
            options={COURSE_STATUSES}
            aria-label="Filter status"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Apply
        </Button>
      </form>

      <PagedTable
        query={coursesQuery}
        label="Courses"
        columns={columns}
        emptyMessage="No courses found."
        errorTitle="Unable to load the courses."
        onPageChange={setPageNum}
      />

      {createOpen && (
        <CourseCreateDialog onClose={() => setCreateOpen(false)} />
      )}

      {toDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setToDelete(null)}
          title={`Delete course "${toDelete.title}"?`}
          description="The course will be deleted."
          confirmLabel="Delete course"
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(toDelete.id, {
              onSuccess: () => setToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
