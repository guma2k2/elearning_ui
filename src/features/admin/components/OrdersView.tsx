"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, Eye, Search } from "lucide-react";
import { FormDateTimeInput, FormInput, FormSelect } from "@/components/Form";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Button } from "@/components/ui/Button";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  useAdminOrdersQuery,
  useCancelOrderMutation,
} from "@/features/admin/api/adminApi";
import { PagedTable } from "@/features/admin/components/PagedTable";
import { ReasonDialog } from "@/features/admin/components/ReasonDialog";
import {
  orderFilterSchema,
  type OrderFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import type { AdminOrder, OrderFilters } from "@/types/admin";
import type { OrderFailureCode } from "@/types/order";
import { ADMIN_ORDER_STATUSES, ORDER_STATUS } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/format";

const PAGE_SIZE = 10;

const FAILURE_LABELS: Record<OrderFailureCode, string> = {
  PAYMENT_FAILED: "Payment failed",
  EXPIRED: "Not paid in time",
  REPLACED: "Replaced by a newer order",
  CANCELLED_BY_ADMIN: "Cancelled by an admin",
  UNDER_REVIEW: "Payment under review",
};

const EMPTY_FILTERS: OrderFilters = {
  from: "",
  to: "",
  orderId: "",
  status: "ALL",
};

export function OrdersView() {
  const [pageNum, setPageNum] = useState(0);
  const [filters, setFilters] = useState<OrderFilters>(EMPTY_FILTERS);
  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AdminOrder | null>(null);

  const ordersQuery = useAdminOrdersQuery(
    pageNum,
    PAGE_SIZE,
    filters
  );
  const cancelMutation = useCancelOrderMutation();

  const filterForm = useForm<OrderFilterValues>({
    resolver: zodResolver(orderFilterSchema),
    defaultValues: EMPTY_FILTERS,
  });

  const columns: DataTableColumn<AdminOrder>[] = [
    {
      key: "id",
      header: "Order ID",
      cell: (row) => `#${row.id}`,
      className: "font-medium",
    },
    {
      key: "student",
      header: "Student",
      cell: (row) => row.student,
      className: "text-muted-foreground",
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => formatDate(row.createdAt),
      className: "text-muted-foreground",
    },
    {
      key: "total",
      header: "Total",
      cell: (row) => formatCurrency(row.totalPrice),
      className: "font-semibold",
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <>
          <OrderStatusBadge status={row.status} />
          {row.failureCode && (
            <p className="mt-1 text-xs text-muted-foreground">
              {FAILURE_LABELS[row.failureCode]}
            </p>
          )}
          {row.reasonFailed && (
            <p className="max-w-xs whitespace-pre-line text-xs text-muted-foreground">
              {row.reasonFailed}
            </p>
          )}
        </>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="inline-flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setDetailOrder(row)}
            aria-label="View order"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {row.status === ORDER_STATUS.PENDING && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => setCancelTarget(row)}
              aria-label="Cancel order"
            >
              <Ban className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Orders management</h1>

      <form
        onSubmit={filterForm.handleSubmit((values) => {
          setPageNum(0);
          setFilters(values);
        })}
        className="flex flex-wrap items-end gap-2"
      >
        <div className="w-44">
          <FormDateTimeInput
            control={filterForm.control}
            name="from"
            label="From"
          />
        </div>
        <div className="w-44">
          <FormDateTimeInput
            control={filterForm.control}
            name="to"
            label="To"
          />
        </div>
        <div className="w-full max-w-80">
          <FormInput
            control={filterForm.control}
            name="orderId"
            placeholder="Order ID"
            label="Order ID"
          />
        </div>
        <div className="w-44">
          <FormSelect
            control={filterForm.control}
            name="status"
            options={ADMIN_ORDER_STATUSES}
            label="Status"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Apply
        </Button>
      </form>

      <PagedTable
        query={ordersQuery}
        label="Orders"
        columns={columns}
        emptyMessage="No orders found."
        errorTitle="Unable to load the orders."
        onPageChange={setPageNum}
      />

      <Dialog
        open={detailOrder !== null}
        onOpenChange={(open) => !open && setDetailOrder(null)}
      >
        {detailOrder && (
          <>
            <DialogHeader>
              <DialogTitle>Order #{detailOrder.id}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <p>
                <strong>Student:</strong> {detailOrder.student}
              </p>
              <p>
                <strong>Coupon:</strong> {detailOrder.coupon}
              </p>
              <div className="divide-y rounded-lg border">
                {detailOrder.orderDetails.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-3 p-3"
                  >
                    <span>{item.course.title}</span>
                    <span className="font-semibold">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </Dialog>

      {cancelTarget && (
        <ReasonDialog
          title="Cancel this order?"
          description="Students do not see this reason."
          submitLabel="Cancel order"
          isPending={cancelMutation.isPending}
          onSubmit={(reason) =>
            cancelMutation.mutate(
              { id: cancelTarget.id, reason },
              { onSuccess: () => setCancelTarget(null) }
            )
          }
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}
