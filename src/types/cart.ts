import type { CourseListItem } from "@/types/course";
import type { OwnReview } from "@/types/review";

export type CartAvailability = "AVAILABLE" | "OWNED" | "NOT_ON_SALE";

export interface CartItem {
  id: number;
  course: CourseListItem;
  buyLater: boolean;
  availability: CartAvailability;
}

export interface Coupon {
  id: number;
  discountPercent: number;
  code: string;
  startTime: string;
  endTime: string;
}

export type CertificateStatus =
  /** The course has no quiz to grade, so it gives no certificate. */
  "NOT_AVAILABLE" | "IN_PROGRESS" | "READY" | "ISSUED" | "REVOKED";

export interface LearningCourseItem {
  id: number;
  course: CourseListItem;
  percentFinished: number;
  review: OwnReview | null;
  certificateStatus: CertificateStatus;
  /** Only set for an issued certificate. */
  certificateCode: string | null;
}
