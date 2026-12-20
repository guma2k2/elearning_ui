import type { AuthUser } from "@/types/auth";
import type { ReviewStudent } from "@/types/review";

export interface AttachmentFile {
  id: number;
  fileName: string;
  fileUrl: string;
}

export interface Classroom {
  id: number;
  name: string;
  description?: string;
  image: string;
  user: AuthUser;
}

export interface ClassroomPost {
  id?: number;
  name: string;
  description: string;
  image: string;
  courseId: number;
}

export interface MeetingEvent {
  id: number;
  type: "meeting";
  createdAt: string;
  code: string;
  startTime: string;
  endTime: string;
}

export interface ReferenceEvent {
  id: number;
  type: "reference";
  createdAt: string;
  description: string;
  files: AttachmentFile[];
}

export interface ExerciseEvent {
  id: number;
  type: "exercise";
  createdAt: string;
  title: string;
  description: string;
  deadline: string;
  files: AttachmentFile[];
}

export type ClassroomEvent = MeetingEvent | ReferenceEvent | ExerciseEvent;

export interface ClassroomDetail {
  id: number;
  name: string;
  description: string;
  image: string;
  events: ClassroomEvent[];
  user: AuthUser;
}

export interface MeetingPost {
  code: string;
  startTime: string;
  endTime: string;
  classroomId: number;
}

export interface ReferencePost {
  description: string;
  classroomId: number;
}

export interface ExercisePost {
  title: string;
  description: string;
  deadline: string;
  classroomId: number;
}

export interface ExerciseDetail {
  id: number;
  title: string;
  description: string;
  deadline: string;
  createdAt: string;
  files: AttachmentFile[];
  classroom: Classroom;
}

export interface StudentExercise {
  id: number;
  fileName: string;
  fileUrl: string;
  submitted: boolean;
  submittedTime: string;
}

export interface StudentExerciseWithStudent extends StudentExercise {
  student: AuthUser;
}

export interface StudentExercisePost {
  fileName: string;
  fileUrl: string;
  submitted: boolean;
  exerciseId?: number;
}

export interface ClassroomReview {
  id: number;
  content: string;
  ratingStar: number;
  createdAt: string;
  updatedAt: string;
  status: boolean;
  student: ReviewStudent;
}

export interface ClassroomReviewPost {
  id?: number;
  classroomId: number;
  content: string;
  ratingStar: number;
}
