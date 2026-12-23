import type { CourseBrief } from "@/types/course";

export type OrderStatus =
  | "SUCCESS"
  | "PENDING"
  | "FAILURE"
  | (string & {});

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
}

export interface Order {
  id: number;
  student: string;
  coupon: string;
  createdAt: string;
  status: OrderStatus;
  totalPrice: number;
  orderDetails: OrderDetail[];
}
