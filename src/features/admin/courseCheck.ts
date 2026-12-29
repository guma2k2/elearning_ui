import type { AdminCourse, CurriculumItem } from "@/types/course";
import { getItemKey } from "@/utils/itemKey";

export const CHECK_PARTS = ["content", "page"] as const;

export type CheckPart = (typeof CHECK_PARTS)[number];

const PART_PARAM = "part";
const ITEM_PARAM = "item";

type Params = Pick<URLSearchParams, "get">;

export function findCheckPart(params: Params): CheckPart {
  const name = params.get(PART_PARAM);
  return CHECK_PARTS.find((part) => part === name) ?? "content";
}

export function checkPartHref(part: CheckPart): string {
  return `?${PART_PARAM}=${part}`;
}

export function checkItemHref(item: CurriculumItem): string {
  return `?${ITEM_PARAM}=${getItemKey(item)}`;
}

export interface CheckedItem {
  item: CurriculumItem;
  key: string;
  /** Such as "2.3". */
  place: string;
  /** With its number: "2. Unit tests". */
  sectionTitle: string;
}

/** The lessons and quizzes of all sections in one row. */
export function getCheckedItems({ sections }: AdminCourse): CheckedItem[] {
  return sections.flatMap((section, sectionIndex) =>
    section.curriculums.map((item, index) => ({
      item,
      key: getItemKey(item),
      place: `${sectionIndex + 1}.${index + 1}`,
      sectionTitle: `${sectionIndex + 1}. ${section.title}`,
    }))
  );
}

export function findCheckedItem(
  items: readonly CheckedItem[],
  params: Params
): CheckedItem | undefined {
  const key = params.get(ITEM_PARAM);
  return items.find((item) => item.key === key);
}
