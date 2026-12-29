"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { FormInput } from "@/components/Form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { DataTableColumn } from "@/components/ui/DataTable";
import {
  useAdminUsersQuery,
  useDeleteAdminUserMutation,
  useToggleAdminUserStatusMutation,
} from "@/features/admin/api/adminApi";
import { PagedTable } from "@/features/admin/components/PagedTable";
import { AccountBadge } from "@/features/admin/components/StatusBadges";
import { UserDialog } from "@/features/admin/components/UserDialog";
import {
  keywordFilterSchema,
  type KeywordFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import { useAuthStore } from "@/store/authStore";
import type { AdminUser } from "@/types/admin";
import { USER_ROLE_OPTIONS } from "@/utils/constants";
import { isSameUser } from "@/utils/user";

const PAGE_SIZE = 10;

export function UsersView() {
  const currentUser = useAuthStore((state) => state.user);
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  /** Null opens the dialog for a new user. */
  const [dialogUser, setDialogUser] = useState<AdminUser | null>();
  const [toDelete, setToDelete] = useState<AdminUser | null>(null);

  const usersQuery = useAdminUsersQuery(pageNum, PAGE_SIZE, keyword);
  const deleteMutation = useDeleteAdminUserMutation();
  const toggleStatusMutation = useToggleAdminUserStatusMutation();

  const searchForm = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  const onSearch = (values: KeywordFilterValues) => {
    setPageNum(0);
    setKeyword(values.keyword.trim());
  };

  const columns: DataTableColumn<AdminUser>[] = [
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
      key: "role",
      header: "Role",
      cell: (row) => (
        <Badge variant="outline">
          {USER_ROLE_OPTIONS.find(({ value }) => value === row.role)?.label ??
            row.role}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) =>
        isSameUser(currentUser, row) ? (
          <AccountBadge active={row.active} />
        ) : (
          <button
            type="button"
            disabled={toggleStatusMutation.isPending}
            onClick={() =>
              toggleStatusMutation.mutate({ id: row.id, status: !row.active })
            }
            aria-label={
              row.active ? "Active, disable user" : "Disabled, activate user"
            }
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <AccountBadge active={row.active} />
          </button>
        ),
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
            onClick={() => setDialogUser(row)}
            aria-label="Edit user"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          {!isSameUser(currentUser, row) && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => setToDelete(row)}
              aria-label="Delete user"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Users management</h1>
        <Button type="button" onClick={() => setDialogUser(null)}>
          <Plus className="h-4 w-4" />
          Add user
        </Button>
      </div>

      <form
        onSubmit={searchForm.handleSubmit(onSearch)}
        className="flex max-w-md items-start gap-2"
      >
        <div className="flex-1">
          <FormInput
            control={searchForm.control}
            name="keyword"
            placeholder="Search by name or email..."
            aria-label="Search users"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>

      <PagedTable
        query={usersQuery}
        label="Users"
        columns={columns}
        emptyMessage="No users found."
        errorTitle="Unable to load the users."
        onPageChange={setPageNum}
      />

      {dialogUser !== undefined && (
        <UserDialog
          user={dialogUser}
          onClose={() => setDialogUser(undefined)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setToDelete(null)}
          title={`Delete user "${toDelete.firstName} ${toDelete.lastName}"?`}
          description="The user will be deleted."
          confirmLabel="Delete user"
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
