"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { FormDateTimeInput, FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useAdminCouponsQuery,
  useDeleteCouponMutation,
  useSaveCouponMutation,
} from "@/features/admin/api/adminApi";
import { PagedTable } from "@/features/admin/components/PagedTable";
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
  const [toDelete, setToDelete] = useState<AdminCoupon | null>(null);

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

  const columns: DataTableColumn<AdminCoupon>[] = [
    { key: "id", header: "ID", cell: (row) => row.id },
    {
      key: "code",
      header: "Code",
      cell: (row) => row.code,
      className: "font-mono font-semibold",
    },
    {
      key: "discount",
      header: "Discount",
      cell: (row) => `${row.discountPercent}%`,
    },
    {
      key: "used",
      header: "Used",
      cell: (row) => `${row.usedCount} / ${row.maxUses ?? "no limit"}`,
    },
    {
      key: "start",
      header: "Start",
      cell: (row) => formatDateTime(row.startTime),
      className: "text-muted-foreground",
    },
    {
      key: "end",
      header: "End",
      cell: (row) => formatDateTime(row.endTime),
      className: "text-muted-foreground",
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
            onClick={() => {
              setEditing(row);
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
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => setToDelete(row)}
            aria-label="Delete coupon"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Coupons management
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

      <PagedTable
        query={couponsQuery}
        label="Coupons"
        columns={columns}
        emptyMessage="No coupons found."
        errorTitle="Unable to load the coupons."
        onPageChange={setPageNum}
      />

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
            <FormDateTimeInput
              control={form.control}
              name="startTime"
              label="Start time"
              withTime
              step={1}
            />
            <FormDateTimeInput
              control={form.control}
              name="endTime"
              label="End time"
              withTime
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

      {toDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setToDelete(null)}
          title={`Delete coupon "${toDelete.code}"?`}
          description="The coupon will be deleted."
          confirmLabel="Delete coupon"
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(toDelete.id, {
              onSuccess: () => setToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
