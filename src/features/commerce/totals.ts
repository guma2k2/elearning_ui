import type { Coupon } from "@/types/cart";
import { applyCoupon } from "@/utils/price";

/** The parts that a course in the cart and the details of a course share. */
export interface PayableCourse {
  id: number;
  title: string;
  image?: string;
  createdBy: string;
  price: number;
  discountedPrice: number;
}

export interface Totals {
  original: number;
  promotion: number;
  coupon: number;
  total: number;
}

export function getFinalPrice(course: PayableCourse, coupon?: Coupon): number {
  return applyCoupon(course.discountedPrice, coupon?.discountPercent ?? 0);
}

export function getTotals(courses: PayableCourse[], coupon?: Coupon): Totals {
  const sum = (getAmount: (course: PayableCourse) => number) =>
    courses.reduce((total, course) => total + getAmount(course), 0);
  const original = sum((course) => course.price);
  const discounted = sum((course) => course.discountedPrice);
  const total = sum((course) => getFinalPrice(course, coupon));

  return {
    original,
    promotion: original - discounted,
    coupon: discounted - total,
    total,
  };
}
