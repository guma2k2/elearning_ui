import type { InstructorProfile } from "@/types/instructor";

export interface Answer {
  id?: number;
  answerText: string;
  reason?: string;
  correct: boolean;
}

export interface Question {
  id?: number;
  title: string;
  answers: Answer[];
}

export interface CurriculumItemBase {
  id?: number;
  title: string;
  number: number;
  index?: number;
  updatedAt: string;
  finished: boolean;
}

export interface LectureItem extends CurriculumItemBase {
  type: "lecture";
  videoId?: string;
  lectureDetails?: string;
  duration?: number;
  formattedDuration: string;
  watchingSecond: number;
}

export interface QuizItem extends CurriculumItemBase {
  type: "quiz";
  description: string;
  questions?: Question[];
}

export type CurriculumItem = LectureItem | QuizItem;

export interface Section {
  id: number;
  title: string;
  number: number;
  objective: string;
  curriculums: CurriculumItem[];
}

export interface CourseListItem {
  id: number;
  title: string;
  level?: string;
  headline?: string;
  slug: string;
  image?: string;
  isPublish?: boolean;
  free?: boolean;
  price: number;
  totalDurationCourse: string;
  totalLectures: number;
  averageRating: number;
  ratingCount: number;
  createdBy: string;
  discountedPrice: number;
}

export interface CourseSummary {
  id: number;
  title: string;
  free: boolean;
  image: string;
  price: number;
  discountedPrice: number;
}

export interface Course {
  id: number;
  title: string;
  topicId: number;
  categoryId: number;
  level?: string;
  headline?: string;
  objectives?: string[];
  requirements?: string[];
  targetAudiences?: string[];
  description?: string;
  imageURL?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  free?: boolean;
  isPublish?: boolean;
  status?: string;
  price: number;
  ratingCount: number;
  averageRating: number;
  totalLectureCourse: number;
  totalDurationCourse: string;
  createdBy: string;
  sections: Section[];
  user?: InstructorProfile;
  learning?: boolean;
  slug: string;
  breadcrumb: string;
  discountedPrice: number;
  reason?: string;
}
