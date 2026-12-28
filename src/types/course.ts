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

export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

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

export interface CourseInstructor {
  id: number;
  fullName: string;
  photo: string;
}

export interface CourseListItem {
  id: number;
  title: string;
  level?: string;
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
  topicId: number;
  categoryId: number;
  level?: string;
  headline?: string;
  objectives?: string[];
  requirements?: string[];
  targetAudiences?: string[];
  description?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  free: boolean;
  status: string;
  price: number;
  /** The price after the running promotion. Always 0 in the admin list and after a save. */
  discountedPrice: number;
  totalLectureCourse: number;
  totalDurationCourse: number | null;
  createdBy: string;
  sections: Section[];
  user: CourseInstructor | null;
  slug: string;
  breadcrumb: string;
  reason?: string;
}
