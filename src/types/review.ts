import type { CourseSummary } from "@/types/course";

export interface ReviewStudent {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo: string;
  active: boolean;
}

export interface Review {
  id: number;
  content: string;
  ratingStar: number;
  createdAt: string;
  updatedAt: string;
  status: string;
  reason: string;
  student: ReviewStudent;
  course: CourseSummary;
}

export interface ReviewPercentages {
  percentFiveStar: number;
  percentFourStar: number;
  percentThreeStar: number;
  percentTwoStar: number;
  percentOneStar: number;
}

export interface PageReviewResponse extends ReviewPercentages {
  pageNum: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  content: Review[];
}
