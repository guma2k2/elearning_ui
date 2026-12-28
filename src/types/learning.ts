import type { UserSummary } from "@/types/auth";
import type { Course } from "@/types/course";

export interface CourseLearnResponse {
  course: Course;
}

export interface LearningLecturePost {
  lectureId: number;
  watchingSecond: number;
  finished: boolean;
}

export interface LearningQuizPost {
  quizId: number;
  finished: boolean;
}

export interface Note {
  id: number;
  content: string;
  second: number;
  lectureId: number;
}

export type NotePost = Omit<Note, "id">;

export type NotePut = Omit<Note, "lectureId">;

export interface LectureRef {
  id: number;
  title: string;
  sectionId: number;
}

export interface AnswerLecture {
  id: number;
  content: string;
  user: UserSummary;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionLecture {
  id: number;
  title: string;
  description: string | null;
  student: UserSummary;
  lecture: LectureRef;
  createdAt: string;
  updatedAt: string;
  answers: AnswerLecture[];
}

export interface QuestionLecturePost {
  title: string;
  description?: string;
  lectureId: number;
}

export interface AnswerLecturePost {
  content: string;
  questionLectureId: number;
}
