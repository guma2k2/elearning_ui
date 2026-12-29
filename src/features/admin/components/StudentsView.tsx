"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, CircleCheck, Search } from "lucide-react";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  useAdminStudentsQuery,
  useToggleStudentStatusMutation,
} from "@/features/admin/api/adminApi";
import { PagedTable } from "@/features/admin/components/PagedTable";
import { AccountBadge } from "@/features/admin/components/StatusBadges";
import {
  keywordFilterSchema,
  type KeywordFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import type { AdminStudent } from "@/types/admin";

const PAGE_SIZE = 10;

export function StudentsView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");

  const studentsQuery = useAdminStudentsQuery(pageNum, PAGE_SIZE, keyword);
  const toggleMutation = useToggleStudentStatusMutation();

  const { control, handleSubmit } = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  const onSearch = (values: KeywordFilterValues) => {
    setPageNum(0);
    setKeyword(values.keyword.trim());
  };

  const columns: DataTableColumn<AdminStudent>[] = [
    { key: "id", header: "ID", cell: (row) => row.id },
    {
      key: "name",
      header: "Name",
      cell: (row) => `${row.firstName} ${row.lastName}`,
      className: "font-medium",
    },
    {
      key: "email",
      header: "Email",
      cell: (row) => row.email,
      className: "text-muted-foreground",
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <AccountBadge active={row.active} />,
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      cell: (row) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={toggleMutation.isPending}
          onClick={() =>
            toggleMutation.mutate({ id: row.id, status: !row.active })
          }
          aria-label={row.active ? "Disable student" : "Activate student"}
        >
          {row.active ? (
            <Ban className="h-4 w-4" />
          ) : (
            <CircleCheck className="h-4 w-4" />
          )}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Students management</h1>

      <form
        onSubmit={handleSubmit(onSearch)}
        className="flex max-w-md items-start gap-2"
      >
        <div className="flex-1">
          <FormInput
            control={control}
            name="keyword"
            placeholder="Search by name or email..."
            aria-label="Search students"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>

      <PagedTable
        query={studentsQuery}
        label="Students"
        columns={columns}
        emptyMessage="No students found."
        errorTitle="Unable to load the students."
        onPageChange={setPageNum}
      />
    </div>
  );
}
