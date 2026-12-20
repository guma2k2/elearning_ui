import { CART_QUERY_KEY, MY_LEARNING_QUERY_KEY } from "@/utils/constants";

export const catalogKeys = {
  all: ["catalog"] as const,
  parentCategories: () => [...catalogKeys.all, "parent-categories"] as const,
  categoryByName: (name: string) =>
    [...catalogKeys.all, "category-by-name", name] as const,
  coursesByCategory: (catId: number) =>
    [...catalogKeys.all, "courses-by-category", catId] as const,
  bestSellers: () => [...catalogKeys.all, "best-sellers"] as const,
  search: (queryString: string) =>
    [...catalogKeys.all, "search", queryString] as const,
  courseDetail: (courseId: number) =>
    [...catalogKeys.all, "course-detail", courseId] as const,
  courseReviews: (courseId: number, ratingStar?: number) =>
    [...catalogKeys.all, "course-reviews", courseId, ratingStar ?? "all"] as const,
  instructor: (instructorId: number) =>
    [...catalogKeys.all, "instructor", instructorId] as const,
  myLearning: () => MY_LEARNING_QUERY_KEY,
  carts: () => CART_QUERY_KEY,
};
