import type { CurriculumItem, Section } from "@/types/course";

/** A lesson and a quiz can have the same id, so the type is part of the key. */
export function getItemKey({
  type,
  id,
}: Pick<CurriculumItem, "type" | "id">): string {
  return `${type}-${id}`;
}

export function getSectionKey(sectionId: number): string {
  return `section-${sectionId}`;
}

/** The keys of a section and its items, in their order. */
interface SectionOrder {
  key: string;
  itemKeys: string[];
}

export type ContentOrder = SectionOrder[];

export function getOrder(sections: Section[]): ContentOrder {
  return sections.map(({ id, curriculums }) => ({
    key: getSectionKey(id),
    itemKeys: curriculums.map(getItemKey),
  }));
}

export function isSameOrder(a: ContentOrder, b: ContentOrder): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Entries that are not in `keys` were added meanwhile and go to the end. */
function sortByKeys<T>(
  entries: T[],
  getKey: (entry: T) => string,
  keys: string[]
): T[] {
  const placeOf = (entry: T) => {
    const place = keys.indexOf(getKey(entry));
    return place === -1 ? keys.length : place;
  };
  return entries.toSorted((a, b) => placeOf(a) - placeOf(b));
}

/** Keys of content that was deleted meanwhile are ignored. */
export function applyOrder(
  sections: Section[],
  order: ContentOrder | null
): Section[] {
  if (!order) return sections;
  return sortByKeys(
    sections,
    ({ id }) => getSectionKey(id),
    order.map(({ key }) => key)
  ).map((section) => {
    const sectionKey = getSectionKey(section.id);
    const itemKeys =
      order.find(({ key }) => key === sectionKey)?.itemKeys ?? [];
    return {
      ...section,
      curriculums: sortByKeys(section.curriculums, getItemKey, itemKeys),
    };
  });
}

function moveEntry<T>(entries: T[], index: number, by: number): T[] {
  const target = index + by;
  if (index === -1 || target < 0 || target >= entries.length) return entries;
  return entries.toSpliced(index, 1).toSpliced(target, 0, entries[index]);
}

/** Moves a section among the sections, or an item inside its own section. */
export function moveInOrder(
  order: ContentOrder,
  movedKey: string,
  by: number
): ContentOrder {
  const sectionIndex = order.findIndex(({ key }) => key === movedKey);
  if (sectionIndex !== -1) return moveEntry(order, sectionIndex, by);
  return order.map((section) => ({
    ...section,
    itemKeys: moveEntry(
      section.itemKeys,
      section.itemKeys.indexOf(movedKey),
      by
    ),
  }));
}

/** The place of a section, such as "2", or of an item, such as "2.3". */
export function findPlace(sections: Section[], key: string): string | null {
  for (const [index, { key: sectionKey, itemKeys }] of getOrder(
    sections
  ).entries()) {
    if (sectionKey === key) return `${index + 1}`;
    const itemIndex = itemKeys.indexOf(key);
    if (itemIndex !== -1) return `${index + 1}.${itemIndex + 1}`;
  }
  return null;
}
