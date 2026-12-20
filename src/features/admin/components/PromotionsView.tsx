"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ListChecks, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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
  useAdminPromotionsQuery,
  useDeletePromotionMutation,
  useSavePromotionMutation,
} from "@/features/admin/api/adminApi";
import {
  promotionSchema,
  type PromotionFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { Promotion } from "@/types/admin";
import { adminPromotionAssignRoute } from "@/utils/constants";

const PAGE_SIZE = 10;

export function PromotionsView() {
  const [pageNum, setPageNum] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);

  const promotionsQuery = useAdminPromotionsQuery(pageNum, PAGE_SIZE);
  const saveMutation = useSavePromotionMutation();
  const deleteMutation = useDeletePromotionMutation();

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionSchema),
    values: editing
      ? {
          name: editing.name,
          discountPercent: editing.discountPercent,
          startTime: editing.startTime.slice(0, 16),
          endTime: editing.endTime.slice(0, 16),
        }
      : { name: "", discountPercent: 10, startTime: "", endTime: "" },
  });

  const onSave = (values: PromotionFormValues) => {
    saveMutation.mutate(
      { id: editing?.id, payload: values },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setEditing(null);
        },
      }
    );
  };

  const pageData = promotionsQuery.data;
  const promotions = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Promotions Management
        </h1>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add promotion
        </Button>
      </div>

      {promotionsQuery.isLoading ? (
        <TableSkeleton columns={6} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">End</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {promotions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No promotions found.
                  </td>
                </tr>
              ) : (
                promotions.map((promo) => (
                  <tr key={promo.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{promo.id}</td>
                    <td className="px-4 py-3 font-medium">{promo.name}</td>
                    <td className="px-4 py-3">{promo.discountPercent}%</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {promo.startTime}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {promo.endTime}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <Link
                            href={adminPromotionAssignRoute(promo.id)}
                            aria-label="Assign courses"
                          >
                            <ListChecks className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditing(promo);
                            setDialogOpen(true);
                          }}
                          aria-label="Edit promotion"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteMutation.mutate(promo.id)}
                          aria-label="Delete promotion"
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
          pageNum={pageData.pageNum}
          totalPages={pageData.totalPages}
          totalElements={pageData.totalElements}
          onPageChange={setPageNum}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>
            {editing ? "Edit promotion" : "Create promotion"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={form.control}
              name="name"
              label="Promotion name"
            />
            <FormInput
              control={form.control}
              name="discountPercent"
              label="Discount (%)"
              type="number"
            />
            <FormInput
              control={form.control}
              name="startTime"
              label="Start time"
              type="datetime-local"
            />
            <FormInput
              control={form.control}
              name="endTime"
              label="End time"
              type="datetime-local"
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
