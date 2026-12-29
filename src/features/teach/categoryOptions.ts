import type { CategoryWithChildren } from "@/types/category";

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
