import { useAdminParentCategoriesQuery } from "@/features/admin/api/adminApi";
import type { AdminCourse } from "@/types/course";

/** Lists the visible categories, and also the current one of the course when it is hidden. */
export function useCategoryOptions(
  course?: Pick<AdminCourse, "categoryId" | "breadcrumb">
) {
  const { data: parents } = useAdminParentCategoriesQuery();
  if (!parents) return [];

  const options = parents.flatMap((parent) => [
    { value: String(parent.id), label: parent.name },
    ...parent.childrens.map((child) => ({
      value: String(child.id),
      label: `— ${child.name}`,
    })),
  ]);
  if (course) {
    const current = String(course.categoryId);
    if (!options.some((option) => option.value === current)) {
      // Without a parent, the breadcrumb starts with "-".
      const name = course.breadcrumb.replace(/^-/, "");
      options.push({ value: current, label: `${name} (hidden)` });
    }
  }
  return options;
}
