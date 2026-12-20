export const classroomKeys = {
  all: ["classroom"] as const,
  byCourse: (courseId: number) =>
    [...classroomKeys.all, "course", courseId] as const,
  detail: (classroomId: number) =>
    [...classroomKeys.all, "detail", classroomId] as const,
  reviews: (classroomId: number) =>
    [...classroomKeys.all, "reviews", classroomId] as const,
  exercise: (exerciseId: number) =>
    [...classroomKeys.all, "exercise", exerciseId] as const,
  studentSubmission: (exerciseId: number) =>
    [...classroomKeys.all, "student-submission", exerciseId] as const,
  submissionsList: (exerciseId: number) =>
    [...classroomKeys.all, "submissions-list", exerciseId] as const,
};
