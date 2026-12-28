"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, ShieldCheck } from "lucide-react";
import { FormInput, FormSelect, FormTextarea } from "@/components/Form";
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
import { StarRating } from "@/components/ui/StarRating";
import {
  useAdminReviewsQuery,
  useUpdateAdminReviewStatusMutation,
} from "@/features/admin/api/adminApi";
import {
  reviewStatusSchema,
  statusSearchFilterSchema,
  type ReviewStatusFormValues,
  type StatusSearchFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import type { AdminReview } from "@/types/review";
import { REVIEW_STATUS, REVIEW_STATUSES } from "@/utils/constants";

const PAGE_SIZE = 10;
const REVIEW_STATUS_EDIT_OPTIONS = REVIEW_STATUSES.filter(
  (item) => item.value !== "ALL"
);

export function ReviewsView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [targetReview, setTargetReview] = useState<AdminReview | null>(null);

  const reviewsQuery = useAdminReviewsQuery(
    pageNum,
    PAGE_SIZE,
    keyword,
    statusFilter
  );
  const updateStatusMutation = useUpdateAdminReviewStatusMutation();

  const filterForm = useForm<StatusSearchFilterValues>({
    resolver: zodResolver(statusSearchFilterSchema),
    defaultValues: { keyword: "", status: "ALL" },
  });

  const statusForm = useForm<ReviewStatusFormValues>({
    resolver: zodResolver(reviewStatusSchema),
    values: {
      status: targetReview?.status ?? REVIEW_STATUS.PUBLISHED,
      reason: "",
    },
  });
  const newStatus = useWatch({ control: statusForm.control, name: "status" });

  const onUpdateStatus = (values: ReviewStatusFormValues) => {
    if (!targetReview) return;
    updateStatusMutation.mutate(
      { id: targetReview.id, status: values.status, reason: values.reason },
      { onSuccess: () => setTargetReview(null) }
    );
  };

  const pageData = reviewsQuery.data;
  const reviews = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Reviews Management</h1>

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
            placeholder="Search reviews..."
            aria-label="Search reviews"
          />
        </div>
        <div className="w-44">
          <FormSelect
            control={filterForm.control}
            name="status"
            options={REVIEW_STATUSES}
            aria-label="Filter status"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Apply
        </Button>
      </form>

      {reviewsQuery.isLoading ? (
        <TableSkeleton columns={7} rows={6} />
      ) : reviewsQuery.isError ? (
        <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
          The review list is unavailable because the backend could not load it.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Content</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No reviews found.
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{review.id}</td>
                    <td className="px-4 py-3">
                      {review.student.firstName} {review.student.lastName}
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3 text-muted-foreground">
                      {review.course.title}
                    </td>
                    <td className="px-4 py-3">
                      <StarRating
                        rating={review.ratingStar}
                        showValue={false}
                        size="sm"
                      />
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-muted-foreground">
                      {review.content}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{review.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setTargetReview(review)}
                        aria-label="Moderate review"
                      >
                        <ShieldCheck className="h-4 w-4" />
                      </Button>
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

      <Dialog
        open={targetReview !== null}
        onOpenChange={(open) => !open && setTargetReview(null)}
      >
        <DialogHeader>
          <DialogTitle>Moderate review</DialogTitle>
        </DialogHeader>
        <form onSubmit={statusForm.handleSubmit(onUpdateStatus)} noValidate>
          <FieldGroup className="gap-4">
            <FormSelect
              control={statusForm.control}
              name="status"
              label="Status"
              options={REVIEW_STATUS_EDIT_OPTIONS}
            />
            {newStatus === REVIEW_STATUS.UNPUBLISHED && (
              <FormTextarea
                control={statusForm.control}
                name="reason"
                label="Reason"
                description={
                  targetReview?.reason
                    ? `Last reason: ${targetReview.reason}`
                    : undefined
                }
                rows={3}
              />
            )}
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setTargetReview(null)}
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
