import type { OrderFilters } from "@/types/admin";

export const adminKeys = {
  all: ["admin"] as const,
  dashboard: () => [...adminKeys.all, "dashboard"] as const,
  timeStats: (year: number) => [...adminKeys.all, "time-stats", year] as const,
  courseStats: (year: number) =>
    [...adminKeys.all, "course-stats", year] as const,
  users: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "users", page, size, keyword] as const,
  students: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "students", page, size, keyword] as const,
  categories: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "categories", page, size, keyword] as const,
  parentCategories: () => [...adminKeys.all, "parent-categories"] as const,
  topics: (page: number, size: number, keyword: string) =>
    [...adminKeys.all, "topics", page, size, keyword] as const,
  topicsByCategory: (catId: number) =>
    [...adminKeys.all, "topics-by-category", catId] as const,
  courses: (page: number, size: number, keyword: string, status: string) =>
    [...adminKeys.all, "courses", page, size, keyword, status] as const,
  courseDetail: (id: number) => [...adminKeys.all, "course", id] as const,
  courseQuestions: (courseId: number) =>
    [...adminKeys.all, "course-questions", courseId] as const,
  coupons: (page: number, size: number) =>
    [...adminKeys.all, "coupons", page, size] as const,
  promotions: (page: number, size: number) =>
    [...adminKeys.all, "promotions", page, size] as const,
  promotionCourses: (id: number) =>
    [...adminKeys.all, "promotion-courses", id] as const,
  orders: (page: number, size: number, filters: OrderFilters) =>
    [...adminKeys.all, "orders", page, size, filters] as const,
  reviews: (page: number, size: number, keyword: string, status: string) =>
    [...adminKeys.all, "reviews", page, size, keyword, status] as const,
};
