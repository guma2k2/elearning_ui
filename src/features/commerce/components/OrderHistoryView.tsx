"use client";

import { useState } from "react";
import Image from "next/image";
import { ReceiptText } from "lucide-react";
import { Price } from "@/components/Price";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useUserOrdersQuery } from "@/features/commerce/api/commerceApi";
import type { Order, OrderFailureCode } from "@/types/order";
import { ORDER_STATUS } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/format";

const FAILURE_MESSAGES: Record<OrderFailureCode, string> = {
  PAYMENT_FAILED:
    "The payment failed or was cancelled. Please order again.",
  EXPIRED: "This order was not paid within 15 minutes. Please order again.",
  REPLACED:
    "Replaced by a newer order, or the course was bought with another order.",
  CANCELLED_BY_ADMIN: "Cancelled by an admin. Please contact support.",
  UNDER_REVIEW: "Your payment is being checked. Please do not pay again.",
};

function getStatusVariant(
  status: string
): "default" | "secondary" | "destructive" | "outline" {
  if (status === ORDER_STATUS.SUCCESS) return "default";
  if (status === ORDER_STATUS.PENDING) return "secondary";
  if (status === ORDER_STATUS.FAILURE) return "destructive";
  return "outline";
}

export function OrderHistoryView() {
  const ordersQuery = useUserOrdersQuery();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  if (ordersQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-56" />
        <TableSkeleton columns={6} rows={5} />
      </div>
    );
  }

  const orders = ordersQuery.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">
        Purchase History
      </h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <ReceiptText className="h-8 w-8 text-muted-foreground" />
          <p className="font-medium">No purchases yet</p>
          <p className="text-sm text-muted-foreground">
            Your completed and pending orders will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Coupon</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">#{order.id}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {order.coupon}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusVariant(order.status)}>
                      {order.status}
                    </Badge>
                    {order.failureCode && (
                      <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                        {FAILURE_MESSAGES[order.failureCode]}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatCurrency(order.totalPrice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
        className="max-w-2xl"
      >
        {selectedOrder && (
          <>
            <DialogHeader>
              <DialogTitle>Order #{selectedOrder.id}</DialogTitle>
              <DialogDescription>
                Placed on {formatDate(selectedOrder.createdAt)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge
                    variant={getStatusVariant(selectedOrder.status)}
                    className="mt-1"
                  >
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Coupon</p>
                  <p className="mt-1 font-medium">
                    {selectedOrder.coupon}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="mt-1 font-bold">
                    {formatCurrency(selectedOrder.totalPrice)}
                  </p>
                </div>
              </div>

              {selectedOrder.failureCode && (
                <p className="text-sm">
                  {FAILURE_MESSAGES[selectedOrder.failureCode]}
                </p>
              )}

              <div className="divide-y rounded-lg border">
                {selectedOrder.orderDetails.map((detail) => (
                  <div
                    key={detail.id}
                    className="flex items-center gap-3 p-3 text-sm"
                  >
                    <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded border bg-muted">
                      <Image
                        src={detail.course.image || "/images/banner-udemy.jpg"}
                        alt={detail.course.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <p className="min-w-0 flex-1 truncate font-medium">
                      {detail.course.title}
                    </p>
                    <div className="flex shrink-0 flex-col items-end">
                      <Price
                        amount={detail.finalPrice}
                        originalAmount={detail.price}
                        className="font-semibold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
