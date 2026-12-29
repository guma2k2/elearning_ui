export const adminKeys = {
  all: ["admin"] as const,
  users: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "users", page, size, keyword] as const,
  students: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "students", page, size, keyword] as const,
  categories: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "categories", page, size, keyword] as const,
  category: (id: number) => [...adminKeys.all, "category", id] as const,
  parentCategories: () => [...adminKeys.all, "parent-categories"] as const,
};
