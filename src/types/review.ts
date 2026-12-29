import type { PageResponse } from "@/types/api";
import type { UserSummary } from "@/types/auth";
import type { CourseBrief, PublicationStatus } from "@/types/course";

export interface Review {
  id: number;
  content: string;
  ratingStar: number;
  createdAt: string;
  updatedAt: string;
  status: PublicationStatus;
  reason: string;
  student: UserSummary;
}

export type OwnReview = Omit<Review, "student" | "createdAt">;

export interface AdminReview extends Review {
  course: CourseBrief;
}

export interface ReviewPercentages {
  percentFiveStar: number;
  percentFourStar: number;
  percentThreeStar: number;
  percentTwoStar: number;
  percentOneStar: number;
}

export type PageReviewResponse = PageResponse<Review> & ReviewPercentages;
