import { CART_QUERY_KEY, MY_LEARNING_QUERY_KEY } from "@/utils/constants";

export const commerceKeys = {
  carts: () => CART_QUERY_KEY,
  myLearning: () => MY_LEARNING_QUERY_KEY,
  orders: () => ["commerce", "orders"] as const,
  courseCheckout: (courseId: number) =>
    ["commerce", "course-checkout", courseId] as const,
};
