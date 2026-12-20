"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useAdminCoursesQuery,
  useAdminParentCategoriesQuery,
  useCreateCourseMutation,
  useDeleteCourseMutation,
  useTopicsByCategoryQuery,
  useUpdateCourseStatusMutation,
} from "@/features/admin/api/adminApi";
import {
  courseCreateSchema,
  statusReasonSchema,
  statusSearchFilterSchema,
  type CourseCreateFormValues,
  type StatusReasonFormValues,
  type StatusSearchFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import { useAuthStore } from "@/store/authStore";
import type { Course } from "@/types/course";
import {
  COURSE_STATUSES,
  ROLES,
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
  classroomCourseRoute,
} from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

const PAGE_SIZE = 10;
const STATUS_UPDATE_OPTIONS = COURSE_STATUSES.filter((s) => s.value !== "ALL");

export function CoursesView() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === ROLES.ADMIN;

  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<Course | null>(null);

  const coursesQuery = useAdminCoursesQuery(
    pageNum,
    PAGE_SIZE,
    keyword,
    statusFilter
  );
  const parentsQuery = useAdminParentCategoriesQuery();
  const createMutation = useCreateCourseMutation();
  const deleteMutation = useDeleteCourseMutation();
  const updateStatusMutation = useUpdateCourseStatusMutation();

  const filterForm = useForm<StatusSearchFilterValues>({
    resolver: zodResolver(statusSearchFilterSchema),
    defaultValues: { keyword: "", status: "ALL" },
  });

  const createForm = useForm<CourseCreateFormValues>({
    resolver: zodResolver(courseCreateSchema),
    defaultValues: {
      title: "",
      categoryId: "",
      topicId: "",
      price: 0,
      free: false,
    },
  });

  const selectedCatId = useWatch({
    control: createForm.control,
    name: "categoryId",
  });
  const topicsQuery = useTopicsByCategoryQuery(
    selectedCatId ? Number(selectedCatId) : undefined
  );

  const statusForm = useForm<StatusReasonFormValues>({
    resolver: zodResolver(statusReasonSchema),
    values: {
      status: statusTarget?.status ?? "PUBLISHED",
      reason: statusTarget?.reason ?? "",
    },
  });

  const categoryOptions = (parentsQuery.data ?? []).flatMap((parent) => [
    { value: String(parent.id), label: parent.name },
    ...parent.childrens.map((child) => ({
      value: String(child.id),
      label: `— ${child.name}`,
    })),
  ]);

  const topicOptions = (topicsQuery.data ?? []).map((topic) => ({
    value: String(topic.id),
    label: topic.name,
  }));

  const onCreate = (values: CourseCreateFormValues) => {
    createMutation.mutate(
      {
        title: values.title,
        categoryId: Number(values.categoryId),
        topicId: Number(values.topicId),
        price: values.free ? 0 : values.price,
        free: values.free,
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          createForm.reset();
        },
      }
    );
  };

  const onUpdateStatus = (values: StatusReasonFormValues) => {
    if (!statusTarget) return;
    updateStatusMutation.mutate(
      {
        id: statusTarget.id,
        status: values.status,
        reason: values.reason,
      },
      { onSuccess: () => setStatusTarget(null) }
    );
  };

  const pageData = coursesQuery.data;
  const courses = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Courses Management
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

      {coursesQuery.isLoading ? (
        <TableSkeleton columns={6} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Instructor</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {courses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No courses found.
                  </td>
                </tr>
              ) : (
                courses.map((course) => (
                  <tr key={course.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{course.id}</td>
                    <td className="max-w-xs truncate px-4 py-3 font-medium">
                      {course.title}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {course.createdBy}
                    </td>
                    <td className="px-4 py-3">
                      {course.free ? "Free" : formatCurrency(course.price)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">
                        {course.status ?? "DRAFT"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <Link
                            href={adminCourseEditRoute(course.id)}
                            aria-label="Edit course"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <Link
                            href={adminCourseQuestionsRoute(course.id)}
                            aria-label="Course Q&A"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <Link
                            href={classroomCourseRoute(course.id)}
                            aria-label="Classrooms"
                          >
                            <Users className="h-4 w-4" />
                          </Link>
                        </Button>
                        {isAdmin && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setStatusTarget(course)}
                            aria-label="Update status"
                          >
                            <ShieldCheck className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteMutation.mutate(course.id)}
                          aria-label="Delete course"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pageData && (
        <PaginationBar
          pageNum={pageData.pageNum}
          totalPages={pageData.totalPages}
          totalElements={pageData.totalElements}
          onPageChange={setPageNum}
        />
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Create course</DialogTitle>
        </DialogHeader>
        <form onSubmit={createForm.handleSubmit(onCreate)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={createForm.control}
              name="title"
              label="Course title"
            />
            <FormSelect
              control={createForm.control}
              name="categoryId"
              label="Category"
              placeholder="Select category"
              options={categoryOptions}
            />
            <FormSelect
              control={createForm.control}
              name="topicId"
              label="Topic"
              placeholder="Select topic"
              options={topicOptions}
            />
            <FormInput
              control={createForm.control}
              name="price"
              label="Price (VND)"
              type="number"
            />
            <FormCheckbox
              control={createForm.control}
              name="free"
              label="Free course"
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Create
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog
        open={statusTarget !== null}
        onOpenChange={(open) => !open && setStatusTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Update course status</DialogTitle>
        </DialogHeader>
        <form onSubmit={statusForm.handleSubmit(onUpdateStatus)} noValidate>
          <FieldGroup className="gap-4">
            <FormSelect
              control={statusForm.control}
              name="status"
              label="Status"
              options={STATUS_UPDATE_OPTIONS}
            />
            <FormTextarea
              control={statusForm.control}
              name="reason"
              label="Reason (optional)"
              rows={3}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStatusTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateStatusMutation.isPending}>
              Save status
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
