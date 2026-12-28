"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { FormInput, FormSelect } from "@/components/Form";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useAdminCoursesQuery,
  useDeleteCourseMutation,
} from "@/features/admin/api/adminApi";
import { CourseCreateDialog } from "@/features/admin/components/CourseCreateDialog";
import {
  statusSearchFilterSchema,
  type StatusSearchFilterValues,
} from "@/features/admin/schemas/adminSchemas";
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

  const coursesQuery = useAdminCoursesQuery(
    pageNum,
    PAGE_SIZE,
    keyword,
    statusFilter
  );
  const deleteMutation = useDeleteCourseMutation();

  const filterForm = useForm<StatusSearchFilterValues>({
    resolver: zodResolver(statusSearchFilterSchema),
    defaultValues: { keyword: "", status: "ALL" },
  });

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
                        {course.status}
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
          pageNum={pageData.pageNumber}
          totalPages={pageData.totalPages}
          totalElements={pageData.totalElements}
          onPageChange={setPageNum}
        />
      )}

      {createOpen && (
        <CourseCreateDialog onClose={() => setCreateOpen(false)} />
      )}
    </div>
  );
}
