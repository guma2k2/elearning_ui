import type { CourseBrief } from "@/types/course";

export type OrderStatus =
  | "SUCCESS"
  | "PENDING"
  | "FAILURE"
  | (string & {});

export type OrderFailureCode =
  | "PAYMENT_FAILED"
  | "EXPIRED"
  | "REPLACED"
  | "CANCELLED_BY_ADMIN"
  | "UNDER_REVIEW";

export interface OrderDetailPost {
  courseId: number;
}

export interface OrderPost {
  couponCode?: string;
  orderDetails: OrderDetailPost[];
}

export interface OrderDetail {
  id: number;
  course: CourseBrief;
  price: number;
  /** What the student pays, after the promotion and the coupon. */
  finalPrice: number;
}

export interface Order {
  id: string;
  student: string;
  coupon: string;
  createdAt: string;
  status: OrderStatus;
  failureCode: OrderFailureCode | null;
  totalPrice: number;
  orderDetails: OrderDetail[];
}

export interface OrderStatusResponse {
  status: OrderStatus;
  failureCode: OrderFailureCode | null;
}
