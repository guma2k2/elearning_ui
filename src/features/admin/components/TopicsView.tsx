"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { FormCheckbox, FormInput } from "@/components/Form";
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
  useAdminTopicsQuery,
  useDeleteTopicMutation,
  useSaveTopicMutation,
} from "@/features/admin/api/adminApi";
import {
  keywordFilterSchema,
  topicSchema,
  type KeywordFilterValues,
  type TopicFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { Topic } from "@/types/admin";

const PAGE_SIZE = 10;

export function TopicsView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Topic | null>(null);

  const topicsQuery = useAdminTopicsQuery(pageNum, PAGE_SIZE, keyword);
  const saveMutation = useSaveTopicMutation();
  const deleteMutation = useDeleteTopicMutation();

  const searchForm = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    values: editing
      ? {
          name: editing.name,
          description: editing.description ?? "",
          isPublish: editing.isPublish,
          categoriesText: editing.categories.join(", "),
        }
      : { name: "", description: "", isPublish: true, categoriesText: "" },
  });

  const onSave = (values: TopicFormValues) => {
    const categories = values.categoriesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    saveMutation.mutate(
      {
        id: editing?.id,
        payload: {
          name: values.name,
          description: values.description,
          isPublish: values.isPublish,
          categories,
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

  const pageData = topicsQuery.data;
  const topics = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Topics Management</h1>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add topic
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
            placeholder="Search topics..."
            aria-label="Search topics"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>

      {topicsQuery.isLoading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Categories</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {topics.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No topics found.
                  </td>
                </tr>
              ) : (
                topics.map((topic) => (
                  <tr key={topic.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{topic.id}</td>
                    <td className="px-4 py-3 font-medium">{topic.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {topic.categories.join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={topic.isPublish ? "default" : "secondary"}
                      >
                        {topic.isPublish ? "Yes" : "No"}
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
                            setEditing(topic);
                            setDialogOpen(true);
                          }}
                          aria-label="Edit topic"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteMutation.mutate(topic.id)}
                          aria-label="Delete topic"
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
          <DialogTitle>{editing ? "Edit topic" : "Create topic"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput control={form.control} name="name" label="Topic name" />
            <FormInput
              control={form.control}
              name="description"
              label="Description (optional)"
            />
            <FormInput
              control={form.control}
              name="categoriesText"
              label="Categories (comma-separated)"
              placeholder="e.g. Web Development, Backend"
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
