import { useAdminParentCategoriesQuery } from "@/features/admin/api/adminApi";

export function useCategoryOptions() {
  const { data: parents = [] } = useAdminParentCategoriesQuery();

  return parents.flatMap((parent) => [
    { value: String(parent.id), label: parent.name },
    ...parent.childrens.map((child) => ({
      value: String(child.id),
      label: `— ${child.name}`,
    })),
  ]);
}
