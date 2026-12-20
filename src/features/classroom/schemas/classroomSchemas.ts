import { z } from "zod";

export const classroomSchema = z.object({
  name: z.string().trim().min(1, "Classroom name is required."),
  description: z.string().trim(),
});

export type ClassroomFormValues = z.infer<typeof classroomSchema>;

export const meetingSchema = z.object({
  code: z.string().trim().min(1, "Meeting code is required."),
  startTime: z.string().min(1, "Start time is required."),
  endTime: z.string().min(1, "End time is required."),
});

export type MeetingFormValues = z.infer<typeof meetingSchema>;

export const referenceSchema = z.object({
  description: z.string().trim().min(1, "Description is required."),
});

export type ReferenceFormValues = z.infer<typeof referenceSchema>;

export const exerciseSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  deadline: z.string().min(1, "Deadline is required."),
});

export type ExerciseFormValues = z.infer<typeof exerciseSchema>;

export const classroomReviewSchema = z.object({
  ratingStar: z.number().min(1, "Please select a rating.").max(5),
  content: z.string().trim().min(1, "Please write your review."),
});

export type ClassroomReviewFormValues = z.infer<typeof classroomReviewSchema>;
