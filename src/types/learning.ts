import type { UserSummary } from "@/types/auth";
import type { Course, QuestionType } from "@/types/course";

export interface LearnAnswer {
  id: number;
  answerText: string;
  /** Absent, like the reason, until the student has finished the quiz. */
  correct?: boolean;
  reason?: string;
}

export interface LearnQuestion {
  id: number;
  title: string;
  type: QuestionType;
  answers: LearnAnswer[];
}

export interface LearnLecture {
  id: number;
  type: "lecture";
  title: string;
  videoId: string | null;
  lectureDetails: string | null;
  formattedDuration: string;
  finished: boolean;
  watchingSecond: number;
}

export interface LearnQuiz {
  id: number;
  type: "quiz";
  title: string;
  description: string | null;
  finished: boolean;
  /** Null without an attempt, and absent for the course owner and admins. */
  bestScore?: number | null;
  questions: LearnQuestion[];
}

export type LearnItem = LearnLecture | LearnQuiz;

export interface LearnSection {
  id: number;
  title: string;
  curriculums: LearnItem[];
}

export interface CourseLearnResponse {
  course: Pick<Course, "id" | "title" | "headline" | "description"> & {
    sections: LearnSection[];
  };
  /** The item to open first. Both are null in a course without items. */
  curriculumId: number | null;
  type: LearnItem["type"] | null;
}

export interface VideoLink {
  url: string;
  expiresAt: string;
}

export interface LearningLecturePost {
  lectureId: number;
  watchingSecond: number;
  finished: boolean;
}

export interface LectureProgress {
  finished: boolean;
  watchingSecond: number;
  watchedSecond: number;
}

export interface QuizAttemptPost {
  answers: { questionId: number; answerIds: number[] }[];
}

export interface QuestionResult {
  questionId: number;
  correct: boolean;
  /** Only present once the quiz is finished. */
  answers?: { id: number; correct: boolean; reason: string | null }[];
}

export interface QuizAttemptResult {
  score: number;
  passed: boolean;
  finished: boolean;
  correctCount: number;
  questionCount: number;
  questions: QuestionResult[];
}

export interface Note {
  id: number;
  content: string;
  second: number;
  lectureId: number;
  lectureTitle: string;
}

export type NotePost = Omit<Note, "id" | "lectureTitle">;

export type NotePut = Omit<Note, "lectureId" | "lectureTitle">;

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
