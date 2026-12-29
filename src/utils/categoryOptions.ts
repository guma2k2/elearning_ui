import type { CategoryWithChildren } from "@/types/category";
import type { AdminCourse } from "@/types/course";

/** A category inside another one is shown as "Development: Web". */
export function toCategoryOptions(parents: readonly CategoryWithChildren[]) {
  return parents.flatMap((parent) => [
    { value: String(parent.id), label: parent.name },
    ...parent.childrens.map((child) => ({
      value: String(child.id),
      label: `${parent.name}: ${child.name}`,
    })),
  ]);
}

/** A hidden category is only in the breadcrumb, with "-" in front of it. */
export function getCategoryName(
  { categoryId, breadcrumb }: AdminCourse,
  parents: readonly CategoryWithChildren[]
): string {
  return (
    toCategoryOptions(parents).find(({ value }) => value === String(categoryId))
      ?.label ?? breadcrumb.replace(/^-/, "")
  );
}
