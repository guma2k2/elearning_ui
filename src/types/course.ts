import type { CourseLevel } from "@/utils/constants";

export interface Answer {
  id: number;
  answerText: string;
  reason?: string | null;
  correct: boolean;
}

/** The status of a course or a review. */
export type PublicationStatus = "PUBLISHED" | "UNDER_REVIEW" | "UNPUBLISHED";

export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export interface Question {
  id: number;
  title: string;
  type: QuestionType;
  answers: Answer[];
}

export interface CurriculumItemBase {
  id: number;
  title: string;
  number: number;
  index?: number;
  updatedAt: string;
  finished: boolean;
}

export interface LectureItem extends CurriculumItemBase {
  type: "lecture";
  videoId?: string | null;
  lectureDetails?: string | null;
  duration?: number;
  formattedDuration: string;
  watchingSecond: number;
}

export interface QuizItem extends CurriculumItemBase {
  type: "quiz";
  description: string | null;
  questions?: Question[];
}

export type CurriculumItem = LectureItem | QuizItem;

export interface Section {
  id: number;
  title: string;
  number: number;
  objective: string | null;
  curriculums: CurriculumItem[];
}

export interface CourseInstructor {
  id: number;
  fullName: string;
  photo: string;
}

export interface CourseListItem {
  id: number;
  title: string;
  /** Empty until one is saved. */
  level?: CourseLevel | "";
  headline?: string;
  slug: string;
  image?: string;
  free: boolean;
  price: number;
  /** The price after the running promotion. */
  discountedPrice: number;
  totalDurationCourse: number | null;
  totalLectures: number;
  createdBy: string;
  /** Counts only published reviews, like the average. */
  ratingCount: number;
  averageRating: number;
}

export interface CourseBrief {
  id: number;
  title: string;
  headline?: string;
  description?: string;
  level: string;
  image?: string;
}

export interface Course {
  id: number;
  title: string;
  categoryId: number;
  level?: CourseLevel | "";
  headline?: string;
  objectives?: string[];
  requirements?: string[];
  targetAudiences?: string[];
  description?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  free: boolean;
  status: PublicationStatus;
  price: number;
  /** The price after the running promotion. Always 0 in the admin list and after a save. */
  discountedPrice: number;
  /** Includes the quizzes. */
  totalLectureCourse: number;
  totalDurationCourse: number | null;
  /** Counts only published reviews, like the average. */
  ratingCount: number;
  averageRating: number;
  createdBy: string;
  sections: Section[];
  user: CourseInstructor | null;
  slug: string;
  breadcrumb: string;
  reason?: string;
}

/** A course as its owner and admins see it. */
export interface AdminCourse extends Course {
  /** The last edit. Approving a course sends back exactly this text. */
  contentUpdatedAt: string | null;
  reviewedAt: string | null;
}
