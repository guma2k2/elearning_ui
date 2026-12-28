"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { FormInput } from "@/components/Form";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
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
  useAdminCouponsQuery,
  useDeleteCouponMutation,
  useSaveCouponMutation,
} from "@/features/admin/api/adminApi";
import {
  couponSchema,
  type CouponFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { AdminCoupon } from "@/types/admin";
import {
  formatDateTime,
  getBrowserTimeZone,
  toDateTimeLocal,
} from "@/utils/format";

const PAGE_SIZE = 10;

export function CouponsView() {
  const [pageNum, setPageNum] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);

  const couponsQuery = useAdminCouponsQuery(pageNum, PAGE_SIZE);
  const saveMutation = useSaveCouponMutation();
  const deleteMutation = useDeleteCouponMutation();

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    values: editing
      ? {
          code: editing.code,
          maxUses: String(editing.maxUses ?? ""),
          discountPercent: editing.discountPercent,
          startTime: toDateTimeLocal(editing.startTime),
          endTime: toDateTimeLocal(editing.endTime),
        }
      : {
          code: "",
          maxUses: "",
          discountPercent: 10,
          startTime: "",
          endTime: "",
        },
  });

  const onSave = (values: CouponFormValues) => {
    saveMutation.mutate(
      {
        id: editing?.id,
        payload: {
          ...values,
          timezone: getBrowserTimeZone(),
          maxUses: values.maxUses ? Number(values.maxUses) : null,
        },
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setEditing(null);
        },
      }
    );
  };

  const pageData = couponsQuery.data;
  const coupons = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Coupons Management
        </h1>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add coupon
        </Button>
      </div>

      {couponsQuery.isLoading ? (
        <TableSkeleton columns={7} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Used</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">End</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {coupons.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No coupons found.
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{coupon.id}</td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {coupon.code}
                    </td>
                    <td className="px-4 py-3">{coupon.discountPercent}%</td>
                    <td className="px-4 py-3">
                      {coupon.usedCount} / {coupon.maxUses ?? "no limit"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDateTime(coupon.startTime)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDateTime(coupon.endTime)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditing(coupon);
                            setDialogOpen(true);
                          }}
                          aria-label="Edit coupon"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteMutation.mutate(coupon.id)}
                          aria-label="Delete coupon"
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit coupon" : "Create coupon"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput control={form.control} name="code" label="Coupon code" />
            <FormInput
              control={form.control}
              name="discountPercent"
              label="Discount (%)"
              type="number"
            />
            <FormInput
              control={form.control}
              name="maxUses"
              label="Usage limit"
              description="Leave it empty for no limit."
              inputMode="numeric"
            />
            <FormInput
              control={form.control}
              name="startTime"
              label="Start time"
              type="datetime-local"
              step={1}
            />
            <FormInput
              control={form.control}
              name="endTime"
              label="End time"
              type="datetime-local"
              step={1}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
