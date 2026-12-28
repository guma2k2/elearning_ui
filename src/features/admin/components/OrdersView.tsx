"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, Eye, Search } from "lucide-react";
import { FormInput, FormSelect } from "@/components/Form";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useAdminOrdersQuery,
  useCancelOrderMutation,
} from "@/features/admin/api/adminApi";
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

  const pageData = ordersQuery.data;
  const orders = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Orders Management</h1>

      <form
        onSubmit={filterForm.handleSubmit((values) => {
          setPageNum(0);
          setFilters(values);
        })}
        className="flex flex-wrap items-end gap-2"
      >
        <div className="w-44">
          <FormInput
            control={filterForm.control}
            name="from"
            type="date"
            label="From"
          />
        </div>
        <div className="w-44">
          <FormInput
            control={filterForm.control}
            name="to"
            type="date"
            label="To"
          />
        </div>
        <div className="w-80">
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

      {ordersQuery.isLoading ? (
        <TableSkeleton columns={6} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">#{order.id}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.student}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(order.totalPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{order.status}</Badge>
                      {order.failureCode && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {FAILURE_LABELS[order.failureCode]}
                        </p>
                      )}
                      {order.reasonFailed && (
                        <p className="max-w-xs whitespace-pre-line text-xs text-muted-foreground">
                          {order.reasonFailed}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setDetailOrder(order)}
                          aria-label="View order"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {order.status === ORDER_STATUS.PENDING && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setCancelTarget(order)}
                            aria-label="Cancel order"
                          >
                            <Ban className="h-4 w-4" />
                          </Button>
                        )}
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
