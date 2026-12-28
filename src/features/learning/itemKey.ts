import type { LearnItem } from "@/types/learning";

/** A lecture and a quiz can have the same id. */
export function getItemKey(item: Pick<LearnItem, "id" | "type">): string {
  return `${item.type}-${item.id}`;
}
