"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { CategoryWithChildren } from "@/types/category";

export function useParentCategoriesQuery() {
  return useQuery({
    queryKey: ["catalog", "parent-categories"],
    queryFn: async () => {
      const response = await axiosClient.get<CategoryWithChildren[]>(
        "/category/parents"
      );
      return response.data;
    },
  });
}
