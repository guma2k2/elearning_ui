"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/Button";
import {
  usePromotionCoursesQuery,
  useToggleCoursePromotionMutation,
} from "@/features/admin/api/adminApi";
import { ADMIN_ROUTES } from "@/utils/constants";

export function AssignPromotionCoursesView({
  promotionId,
}: {
  promotionId: number;
}) {
  const coursesQuery = usePromotionCoursesQuery(promotionId);
  const toggleMutation = useToggleCoursePromotionMutation(promotionId);

  if (coursesQuery.isLoading) {
    return (
      <div className="max-w-4xl space-y-6">
        <TableSkeleton columns={3} rows={6} />
      </div>
    );
  }

  const courses = coursesQuery.data ?? [];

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
          Assign Courses (Promotion #{promotionId})
        </h1>
        <p className="text-sm text-muted-foreground">
          The API does not report which courses are already in this promotion.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Course ID</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {courses.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No courses available.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">{course.id}</td>
                  <td className="px-4 py-3 font-medium">{course.title}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={toggleMutation.isPending}
                        onClick={() =>
                          toggleMutation.mutate({
                            courseId: course.id,
                            assign: true,
                          })
                        }
                      >
                        Assign
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={toggleMutation.isPending}
                        onClick={() =>
                          toggleMutation.mutate({
                            courseId: course.id,
                            assign: false,
                          })
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
