import type { CourseListItem } from "@/types/course";
import type { Review } from "@/types/review";

export interface CartItem {
  id: number;
  course: CourseListItem;
  buyLater: boolean;
}

export interface Coupon {
  id: number;
  discountPercent: number;
  code: string;
  startTime: string;
  endTime: string;
}

export interface LearningCourseItem {
  id: number;
  course: CourseListItem;
  percentFinished: number;
  review?: Review | null;
}
