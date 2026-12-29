"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PARENT_CATEGORIES_KEY } from "@/hooks/useParentCategoriesQuery";
import { axiosClient } from "@/services/axiosClient";
import type { CategoryPost } from "@/types/admin";
import type { PageResponse } from "@/types/api";
import type { Category } from "@/types/category";

/** The most that the API returns at once. */
const PAGE_SIZE = 50;

const CATEGORIES_KEY = ["admin", "categories"] as const;

async function loadPage(pageNum: number) {
  const response = await axiosClient.get<PageResponse<Category>>(
    "/admin/category/paging",
    { params: { pageNum, pageSize: PAGE_SIZE } }
  );
  return response.data;
}

async function loadAllCategories(): Promise<Category[]> {
  const firstPage = await loadPage(0);
  const otherPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, i) => loadPage(i + 1))
  );
  const categories = [firstPage, ...otherPages]
    .flatMap(({ content }) => content)
    // The API returns -1 as the parent of a top-level category.
    .map((category) => ({
      ...category,
      parentId:
        category.parentId && category.parentId > 0
          ? category.parentId
          : undefined,
    }));
  // A change between two pages can move a category onto both.
  return [...new Map(categories.map((item) => [item.id, item])).values()];
}

/** Every category, also hidden ones. */
export function useCategoriesQuery() {
  return useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: loadAllCategories,
    staleTime: 0,
  });
}

function useReloadCategories() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    void queryClient.invalidateQueries({ queryKey: PARENT_CATEGORIES_KEY });
  };
}

/** Without an id, a new category is created. */
export function useSaveCategoryMutation(categoryId?: number) {
  const reloadCategories = useReloadCategories();
  return useMutation({
    mutationFn: (payload: CategoryPost) =>
      categoryId
        ? axiosClient.put(`/admin/category/${categoryId}`, payload)
        : axiosClient.post("/admin/category", payload),
    // Also after an error, because someone else may have deleted it first.
    onSettled: reloadCategories,
  });
}

export function useDeleteCategoryMutation(categoryId: number) {
  const reloadCategories = useReloadCategories();
  return useMutation({
    mutationFn: () => axiosClient.delete(`/admin/category/${categoryId}`),
    // Also after an error, because someone else may have deleted it first.
    onSettled: reloadCategories,
  });
}
