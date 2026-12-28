import type { PageResponse } from "@/types/api";

/** Joins loaded pages. A new item moves the others, so the next page can repeat some of them. */
export function joinPages<T extends { id: number }>(
  pages: PageResponse<T>[] = []
): T[] {
  const items = pages.flatMap((page) => page.content);
  return [...new Map(items.map((item) => [item.id, item])).values()];
}
