"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { CategoryWithChildren } from "@/types/category";

export const PARENT_CATEGORIES_KEY = ["catalog", "parent-categories"] as const;

export function useParentCategoriesQuery() {
  return useQuery({
    queryKey: PARENT_CATEGORIES_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<CategoryWithChildren[]>(
        "/category/parents"
      );
      return response.data;
    },
  });
}
