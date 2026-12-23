"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Search, ShieldCheck } from "lucide-react";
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
import {
  useAdminOrdersQuery,
  useUpdateAdminOrderStatusMutation,
} from "@/features/admin/api/adminApi";
import {
  orderFilterSchema,
  statusReasonSchema,
  type OrderFilterValues,
  type StatusReasonFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { OrderFilters } from "@/types/admin";
import type { Order } from "@/types/order";
import { ADMIN_ORDER_STATUSES } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/format";

const PAGE_SIZE = 10;
const ORDER_STATUS_EDIT_OPTIONS = ADMIN_ORDER_STATUSES.filter(
  (item) => item.value !== "ALL"
);

const EMPTY_FILTERS: OrderFilters = { date: "", orderId: "", status: "ALL" };

export function OrdersView() {
  const [pageNum, setPageNum] = useState(0);
  const [filters, setFilters] = useState<OrderFilters>(EMPTY_FILTERS);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [statusOrder, setStatusOrder] = useState<Order | null>(null);

  const ordersQuery = useAdminOrdersQuery(
    pageNum,
    PAGE_SIZE,
    filters
  );
  const updateStatusMutation = useUpdateAdminOrderStatusMutation();

  const filterForm = useForm<OrderFilterValues>({
    resolver: zodResolver(orderFilterSchema),
    defaultValues: EMPTY_FILTERS,
  });

  const statusForm = useForm<StatusReasonFormValues>({
    resolver: zodResolver(statusReasonSchema),
    values: {
      status: statusOrder?.status ?? "SUCCESS",
      reason: "",
    },
  });

  const onUpdateStatus = (values: StatusReasonFormValues) => {
    if (!statusOrder) return;
    updateStatusMutation.mutate(
      { id: statusOrder.id, status: values.status, reason: values.reason },
      { onSuccess: () => setStatusOrder(null) }
    );
  };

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
        className="flex flex-wrap items-start gap-2"
      >
        <div className="w-44">
          <FormInput
            control={filterForm.control}
            name="date"
            type="date"
            aria-label="Order date"
          />
        </div>
        <div className="w-36">
          <FormInput
            control={filterForm.control}
            name="orderId"
            inputMode="numeric"
            placeholder="Order ID"
            aria-label="Order ID"
          />
        </div>
        <div className="w-44">
          <FormSelect
            control={filterForm.control}
            name="status"
            options={ADMIN_ORDER_STATUSES}
            aria-label="Filter status"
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
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setStatusOrder(order)}
                          aria-label="Update status"
                        >
                          <ShieldCheck className="h-4 w-4" />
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

      <Dialog
        open={statusOrder !== null}
        onOpenChange={(open) => !open && setStatusOrder(null)}
      >
        <DialogHeader>
          <DialogTitle>Update order status</DialogTitle>
        </DialogHeader>
        <form onSubmit={statusForm.handleSubmit(onUpdateStatus)} noValidate>
          <FieldGroup className="gap-4">
            <FormSelect
              control={statusForm.control}
              name="status"
              label="Status"
              options={ORDER_STATUS_EDIT_OPTIONS}
              description="Setting an order to Success does not enroll the student."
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
              onClick={() => setStatusOrder(null)}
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
