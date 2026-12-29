import type { CurriculumItem } from "@/types/course";

/** A lesson and a quiz can have the same id, so the type is part of the key. */
export function getItemKey({
  type,
  id,
}: Pick<CurriculumItem, "type" | "id">): string {
  return `${type}-${id}`;
}
