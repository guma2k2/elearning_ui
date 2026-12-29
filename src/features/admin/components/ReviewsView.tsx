"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, ShieldCheck } from "lucide-react";
import { FormInput, FormSelect, FormTextarea } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { StarRating } from "@/components/ui/StarRating";
import {
  useAdminReviewsQuery,
  useUpdateAdminReviewStatusMutation,
} from "@/features/admin/api/adminApi";
import { PagedTable } from "@/features/admin/components/PagedTable";
import { PublicationBadge } from "@/features/admin/components/StatusBadges";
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

  const columns: DataTableColumn<AdminReview>[] = [
    { key: "id", header: "ID", cell: (row) => row.id },
    {
      key: "student",
      header: "Student",
      cell: (row) => `${row.student.firstName} ${row.student.lastName}`,
    },
    {
      key: "course",
      header: "Course",
      cell: (row) => row.course.title,
      className: "max-w-[180px] truncate text-muted-foreground",
    },
    {
      key: "rating",
      header: "Rating",
      cell: (row) => (
        <StarRating rating={row.ratingStar} showValue={false} size="sm" />
      ),
    },
    {
      key: "content",
      header: "Content",
      cell: (row) => row.content,
      className: "max-w-xs truncate text-muted-foreground",
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <PublicationBadge status={row.status} />,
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
          onClick={() => setTargetReview(row)}
          aria-label="Moderate review"
        >
          <ShieldCheck className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Reviews management</h1>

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

      <PagedTable
        query={reviewsQuery}
        label="Reviews"
        columns={columns}
        emptyMessage="No reviews found."
        errorTitle="Unable to load the reviews."
        onPageChange={setPageNum}
      />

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
