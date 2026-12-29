"use client";

import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { useUserOrdersQuery } from "@/features/commerce/api/commerceApi";
import { OrderDetailsDialog } from "@/features/commerce/components/OrderDetailsDialog";
import { ORDER_FAILURE_MESSAGES } from "@/features/commerce/orderFailureMessages";
import type { Order } from "@/types/order";
import { formatCurrency, formatDate } from "@/utils/format";

export function OrderHistoryView() {
  const ordersQuery = useUserOrdersQuery();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const columns: DataTableColumn<Order>[] = [
    {
      key: "id",
      header: "Order ID",
      cell: (order) => `#${order.id}`,
      className: "font-medium",
    },
    {
      key: "coupon",
      header: "Coupon",
      cell: (order) => order.coupon,
      className: "text-muted-foreground",
    },
    {
      key: "date",
      header: "Date",
      cell: (order) => formatDate(order.createdAt),
      className: "whitespace-nowrap text-muted-foreground",
    },
    {
      key: "status",
      header: "Status",
      cell: (order) => (
        <>
          <OrderStatusBadge status={order.status} />
          {order.failureCode && (
            <p className="mt-1 min-w-48 max-w-xs text-xs text-muted-foreground">
              {ORDER_FAILURE_MESSAGES[order.failureCode]}
            </p>
          )}
        </>
      ),
    },
    {
      key: "total",
      header: "Total",
      cell: (order) => formatCurrency(order.totalPrice),
      align: "right",
      className: "whitespace-nowrap font-semibold",
    },
    {
      key: "actions",
      header: "Actions",
      cell: (order) => (
        <Button
          variant="outline"
          size="sm"
          aria-label={`Details of order #${order.id}`}
          onClick={() => setSelectedOrder(order)}
        >
          Details
        </Button>
      ),
      align: "right",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">
        Purchase history
      </h1>

      {ordersQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load your orders."
          onRetry={ordersQuery.refetch}
        />
      ) : (
        <DataTable
          label="Your orders"
          columns={columns}
          rows={ordersQuery.data ?? []}
          getRowKey={(order) => order.id}
          emptyMessage="No purchases yet."
          isLoading={ordersQuery.isPending}
        />
      )}

      {selectedOrder && (
        <OrderDetailsDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
