import type { CourseSummary } from "@/types/course";

export type OrderStatus =
  | "SUCCESS"
  | "PENDING"
  | "CANCEL"
  | "FAILURE"
  | (string & {});

export interface OrderDetailPost {
  courseId: number;
  price: number;
}

export interface OrderPost {
  couponCode?: string | null;
  orderDetails: OrderDetailPost[];
}

export interface OrderStatusPost {
  status: OrderStatus;
  reason: string;
}

export interface OrderDetail {
  id: number;
  course: CourseSummary;
  price: number;
}

export interface Order {
  id: number;
  student: string;
  coupon: string;
  createdAt: string;
  status: OrderStatus;
  totalPrice: number;
  reason: string;
  orderDetails: OrderDetail[];
}
