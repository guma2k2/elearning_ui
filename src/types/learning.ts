import type { AuthUser } from "@/types/auth";
import type { ReviewStudent } from "@/types/review";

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
  id?: number;
  content: string;
  second: number;
  lectureId: number;
}

export interface NotePost {
  id?: number;
  content: string;
  second: number;
  lectureId: number;
}

export interface LectureRef {
  id: number;
  title: string;
  sectionId: number;
}

export interface AnswerLecture {
  id: number;
  content: string;
  user: AuthUser;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionLecture {
  id: number;
  title: string;
  description: string;
  student: ReviewStudent;
  lecture: LectureRef;
  createdAt: string;
  updatedAt: string;
  answers: AnswerLecture[];
}

export interface QuestionLecturePost {
  id?: number;
  title: string;
  description: string;
  lectureId: number;
}

export interface AnswerLecturePost {
  id?: number;
  content: string;
  questionLectureId: number;
}
