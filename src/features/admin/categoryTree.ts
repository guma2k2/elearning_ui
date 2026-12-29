import type { Language } from "@/i18n/language";
import type { Category } from "@/types/category";

export interface CategoryBranch {
  parent: Category;
  children: Category[];
}

/** Top-level categories with the ones inside them, both sorted by name. */
export function buildCategoryTree(
  categories: readonly Category[],
  language: Language
): CategoryBranch[] {
  const sorted = categories.toSorted((a, b) =>
    a.name.localeCompare(b.name, language)
  );
  return sorted
    .filter(({ parentId }) => parentId === undefined)
    .map((parent) => ({
      parent,
      children: sorted.filter(({ parentId }) => parentId === parent.id),
    }));
}

/** A parent that fits keeps everything inside it. */
export function searchCategoryTree(
  tree: readonly CategoryBranch[],
  keyword: string
): CategoryBranch[] {
  const word = keyword.trim().toLowerCase();
  const fits = ({ name }: Category) => name.toLowerCase().includes(word);
  return tree
    .map(({ parent, children }) => ({
      parent,
      children: fits(parent) ? children : children.filter(fits),
    }))
    .filter(({ parent, children }) => fits(parent) || children.length > 0);
}
