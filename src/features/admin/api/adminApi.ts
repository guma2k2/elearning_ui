"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { adminKeys } from "@/features/admin/api/adminKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage, type PageResponse } from "@/types/api";
import type {
  AdminStudent,
  AdminUser,
  AdminUserPayload,
  CategoryPost,
} from "@/types/admin";
import type { Category, CategoryWithChildren } from "@/types/category";
import { uploadImage } from "@/utils/media";

// Users
export function useAdminUsersQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.users(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminUser>>(
        "/admin/users/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useSaveAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id?: number;
      payload: Omit<AdminUserPayload, "photo">;
      avatarFile?: File | null;
    }) => {
      const photo = input.avatarFile
        ? await uploadImage(input.avatarFile)
        : "";
      const body = { ...input.payload, photo };
      return input.id
        ? axiosClient.put(`/admin/users/${input.id}`, body)
        : axiosClient.post("/admin/users", body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
      toast.success("User saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save user.")),
  });
}

export function useDeleteAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/users/${id}`),
    onSuccess: () => toast.success("User deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete user.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
    },
  });
}

export function useToggleAdminUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) =>
      axiosClient.put(`/admin/users/${id}/status/${status}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
      toast.success("User status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

// Students
export function useAdminStudentsQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.students(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminStudent>>(
        "/admin/students/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useToggleStudentStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) =>
      axiosClient.put(`/admin/students/${id}/status/${status}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "students"] });
      toast.success("Student status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

// Categories
export function useAdminCategoriesQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.categories(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Category>>(
        "/admin/category/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useAdminParentCategoriesQuery() {
  return useQuery({
    queryKey: adminKeys.parentCategories(),
    queryFn: async () => {
      const res = await axiosClient.get<CategoryWithChildren[]>(
        "/category/parents"
      );
      return res.data;
    },
  });
}

/** Also finds hidden categories, which the list of parents leaves out. */
export function useAdminCategoryQuery(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.category(id ?? 0),
    queryFn: async () => {
      const res = await axiosClient.get<Category>(`/admin/category/${id}`);
      return res.data;
    },
    enabled: id !== undefined,
  });
}

export function useSaveCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: CategoryPost }) =>
      id
        ? axiosClient.put(`/admin/category/${id}`, payload)
        : axiosClient.post("/admin/category", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "category"] });
      void queryClient.invalidateQueries({ queryKey: adminKeys.parentCategories() });
      toast.success("Category saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save category.")),
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/category/${id}`),
    onSuccess: () => toast.success("Category deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete category.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
      void queryClient.invalidateQueries({ queryKey: adminKeys.parentCategories() });
    },
  });
}
