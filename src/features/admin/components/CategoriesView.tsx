"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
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
  useAdminCategoriesQuery,
  useAdminCategoryQuery,
  useAdminParentCategoriesQuery,
  useDeleteCategoryMutation,
  useSaveCategoryMutation,
} from "@/features/admin/api/adminApi";
import {
  categorySchema,
  keywordFilterSchema,
  type CategoryFormValues,
  type KeywordFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import type { Category } from "@/types/category";

const PAGE_SIZE = 10;

export function CategoriesView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const categoriesQuery = useAdminCategoriesQuery(pageNum, PAGE_SIZE, keyword);
  const parentsQuery = useAdminParentCategoriesQuery();
  const saveMutation = useSaveCategoryMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const searchForm = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  // The API returns -1 as the parent of a top-level category.
  const parentId =
    editing?.parentId && editing.parentId > 0 ? editing.parentId : undefined;
  const isParentHidden =
    parentId !== undefined &&
    parentsQuery.data !== undefined &&
    !parentsQuery.data.some((cat) => cat.id === parentId);
  const hiddenParentQuery = useAdminCategoryQuery(
    isParentHidden ? parentId : undefined
  );

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    values: editing
      ? {
          name: editing.name,
          description: editing.description ?? "",
          parentId: String(parentId ?? ""),
          isPublish: editing.isPublish,
        }
      : { name: "", description: "", parentId: "", isPublish: true },
  });

  const parentOptions = [
    { label: "None (Root category)", value: "" },
    ...(parentsQuery.data ?? []).map((cat) => ({
      label: cat.name,
      value: String(cat.id),
    })),
    ...(isParentHidden
      ? [
          {
            label: `${hiddenParentQuery.data?.name ?? `#${parentId}`} (hidden)`,
            value: String(parentId),
          },
        ]
      : []),
  ];

  const onSave = (values: CategoryFormValues) => {
    saveMutation.mutate(
      {
        id: editing?.id,
        payload: {
          name: values.name,
          description: values.description,
          isPublish: values.isPublish,
          parentId: values.parentId ? Number(values.parentId) : undefined,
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

  const pageData = categoriesQuery.data;
  const categories = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Categories Management
        </h1>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add category
        </Button>
      </div>

      <form
        onSubmit={searchForm.handleSubmit((values) => {
          setPageNum(0);
          setKeyword(values.keyword.trim());
        })}
        className="flex max-w-md items-start gap-2"
      >
        <div className="flex-1">
          <FormInput
            control={searchForm.control}
            name="keyword"
            placeholder="Search categories..."
            aria-label="Search categories"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>

      {categoriesQuery.isLoading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{cat.id}</td>
                    <td className="px-4 py-3 font-medium">{cat.name}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-muted-foreground">
                      {cat.description || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isPublish ? "default" : "secondary"}>
                        {cat.isPublish ? "Yes" : "No"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditing(cat);
                            setDialogOpen(true);
                          }}
                          aria-label="Edit category"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteMutation.mutate(cat.id)}
                          aria-label="Delete category"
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
          <DialogTitle>
            {editing ? "Edit category" : "Create category"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput control={form.control} name="name" label="Name" />
            <FormTextarea
              control={form.control}
              name="description"
              label="Description"
              rows={3}
            />
            <FormSelect
              control={form.control}
              name="parentId"
              label="Parent category"
              options={parentOptions}
            />
            <FormCheckbox
              control={form.control}
              name="isPublish"
              label="Published"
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
