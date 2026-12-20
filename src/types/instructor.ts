import type { CourseListItem } from "@/types/course";

export interface InstructorProfile {
  id: number;
  fullName: string;
  headline?: string;
  photo: string;
  averageRating: number;
  numberOfReview: number;
  numberOfStudent: number;
  numberOfCourse: number;
  courses?: CourseListItem[];
}
