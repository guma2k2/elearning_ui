"use client";

import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { FormCheckbox, FormInput, FormSelect } from "@/components/Form";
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
  useAdminUsersQuery,
  useDeleteAdminUserMutation,
  useSaveAdminUserMutation,
  useToggleAdminUserStatusMutation,
} from "@/features/admin/api/adminApi";
import {
  createAdminUserSchema,
  keywordFilterSchema,
  type AdminUserFormValues,
  type KeywordFilterValues,
} from "@/features/admin/schemas/adminSchemas";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useAuthStore } from "@/store/authStore";
import type { AdminUser } from "@/types/admin";
import { GENDERS, ROLES, USER_ROLE_OPTIONS } from "@/utils/constants";
import { splitDate } from "@/utils/format";
import { describePasswordPolicy } from "@/utils/passwordPolicy";
import { isSameUser } from "@/utils/user";

const PAGE_SIZE = 10;

export function UsersView() {
  const currentUser = useAuthStore((state) => state.user);
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const usersQuery = useAdminUsersQuery(pageNum, PAGE_SIZE, keyword);
  const saveMutation = useSaveAdminUserMutation();
  const deleteMutation = useDeleteAdminUserMutation();
  const toggleStatusMutation = useToggleAdminUserStatusMutation();
  const { data: passwordPolicy } = usePasswordPolicyQuery();
  const isOwnAccount =
    editingUser !== null && isSameUser(currentUser, editingUser);

  const searchForm = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  const userForm = useForm<AdminUserFormValues>({
    resolver: zodResolver(
      createAdminUserSchema(passwordPolicy, editingUser === null)
    ),
    values: editingUser
      ? {
          firstName: editingUser.firstName,
          lastName: editingUser.lastName,
          email: editingUser.email,
          gender: editingUser.gender === "FEMALE" ? "FEMALE" : "MALE",
          role: editingUser.role,
          active: editingUser.active,
          dateOfBirth: editingUser.dateOfBirth,
          password: "",
        }
      : {
          firstName: "",
          lastName: "",
          email: "",
          gender: "MALE",
          role: ROLES.INSTRUCTOR,
          active: true,
          dateOfBirth: "",
          password: "",
        },
  });

  const openCreate = () => {
    setEditingUser(null);
    setAvatarFile(null);
    setDialogOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    setAvatarFile(null);
    setDialogOpen(true);
  };

  const onSearch = (values: KeywordFilterValues) => {
    setPageNum(0);
    setKeyword(values.keyword.trim());
  };

  const onSave = ({
    dateOfBirth,
    email,
    password,
    role,
    ...details
  }: AdminUserFormValues) => {
    saveMutation.mutate(
      {
        id: editingUser?.id,
        avatarFile,
        payload: {
          ...details,
          ...splitDate(dateOfBirth),
          ...(!isOwnAccount && { email, password }),
          ...(!editingUser && { role }),
        },
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setEditingUser(null);
          setAvatarFile(null);
        },
      }
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAvatarFile(event.target.files?.[0] ?? null);
  };

  const pageData = usersQuery.data;
  const users = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Users Management</h1>
        <Button type="button" onClick={openCreate}>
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

      {usersQuery.isLoading ? (
        <TableSkeleton columns={6} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isOwnRow = isSameUser(currentUser, user);
                  const statusBadge = (
                    <Badge variant={user.active ? "default" : "destructive"}>
                      {user.active ? "Active" : "Disabled"}
                    </Badge>
                  );
                  return (
                    <tr key={user.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">{user.id}</td>
                      <td className="px-4 py-3 font-medium">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{user.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {isOwnRow ? (
                          statusBadge
                        ) : (
                          <button
                            type="button"
                            disabled={toggleStatusMutation.isPending}
                            onClick={() =>
                              toggleStatusMutation.mutate({
                                id: user.id,
                                status: !user.active,
                              })
                            }
                          >
                            {statusBadge}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(user)}
                            aria-label="Edit user"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {!isOwnRow && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              disabled={deleteMutation.isPending}
                              onClick={() => deleteMutation.mutate(user.id)}
                              aria-label="Delete user"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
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
          <DialogTitle>{editingUser ? "Edit user" : "Create user"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={userForm.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                control={userForm.control}
                name="firstName"
                label="First name"
              />
              <FormInput
                control={userForm.control}
                name="lastName"
                label="Last name"
              />
            </div>
            {!isOwnAccount && (
              <FormInput
                control={userForm.control}
                name="email"
                label="Email"
                type="email"
              />
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={userForm.control}
                name="gender"
                label="Gender"
                options={GENDERS}
              />
              {!editingUser && (
                <FormSelect
                  control={userForm.control}
                  name="role"
                  label="Role"
                  options={USER_ROLE_OPTIONS}
                />
              )}
            </div>
            <FormInput
              control={userForm.control}
              name="dateOfBirth"
              label="Date of birth"
              type="date"
            />
            {!isOwnAccount && (
              <>
                <FormInput
                  control={userForm.control}
                  name="password"
                  label={editingUser ? "New password (optional)" : "Password"}
                  description={describePasswordPolicy(passwordPolicy)}
                  type="password"
                  autoComplete="new-password"
                />
                <FormCheckbox
                  control={userForm.control}
                  name="active"
                  label="Account active"
                />
              </>
            )}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Avatar (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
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
