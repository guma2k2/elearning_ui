"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { classroomKeys } from "@/features/classroom/api/classroomKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type {
  Classroom,
  ClassroomDetail,
  ClassroomPost,
  ClassroomReview,
  ClassroomReviewPost,
  ExerciseDetail,
  ExercisePost,
  MeetingPost,
  ReferencePost,
  StudentExercise,
  StudentExerciseWithStudent,
} from "@/types/classroom";
import { uploadMediaFile } from "@/utils/media";

export function useCourseClassroomsQuery(courseId: number) {
  return useQuery({
    queryKey: classroomKeys.byCourse(courseId),
    queryFn: async () => {
      const response = await axiosClient.get<Classroom[]>(
        `/classrooms/course/${courseId}`
      );
      return response.data;
    },
  });
}

export function useCreateClassroomMutation(courseId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      payload: Omit<ClassroomPost, "image">;
      imageFile?: File | null;
    }) => {
      const image = input.imageFile
        ? await uploadMediaFile(input.imageFile, "image")
        : "";
      await axiosClient.post("/classrooms", { ...input.payload, image });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.byCourse(courseId),
      });
      toast.success("Classroom created.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create classroom."));
    },
  });
}

export function useDeleteClassroomMutation(courseId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (classroomId: number) =>
      axiosClient.delete(`/classrooms/${classroomId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.byCourse(courseId),
      });
      toast.success("Classroom deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete classroom."));
    },
  });
}

export function useClassroomDetailQuery(classroomId: number) {
  return useQuery({
    queryKey: classroomKeys.detail(classroomId),
    queryFn: async () => {
      const response = await axiosClient.get<ClassroomDetail>(
        `/classrooms/${classroomId}`
      );
      return response.data;
    },
  });
}

export function useCreateMeetingMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MeetingPost) =>
      axiosClient.post("/meetings", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Meeting scheduled.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create meeting."));
    },
  });
}

export function useDeleteMeetingMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (meetingId: number) =>
      axiosClient.delete(`/meetings/${meetingId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Meeting deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete meeting."));
    },
  });
}

export function useCreateReferenceMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      payload: ReferencePost;
      file?: File | null;
    }) => {
      const response = await axiosClient.post<{ id: number }>(
        "/references",
        input.payload
      );
      const referenceId = response.data.id;
      if (input.file) {
        const fileUrl = await uploadMediaFile(input.file, "file");
        await axiosClient.post("/referencefiles", {
          fileName: input.file.name,
          fileUrl,
          referenceId,
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Reference posted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to post reference."));
    },
  });
}

export function useDeleteReferenceMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (referenceId: number) =>
      axiosClient.delete(`/references/${referenceId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Reference deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete reference."));
    },
  });
}

export function useCreateExerciseMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      payload: ExercisePost;
      file?: File | null;
    }) => {
      const response = await axiosClient.post<{ id: number }>(
        "/exercises",
        input.payload
      );
      const exerciseId = response.data.id;
      if (input.file) {
        const fileUrl = await uploadMediaFile(input.file, "file");
        await axiosClient.post("/exercise-files", {
          fileName: input.file.name,
          fileUrl,
          exerciseId,
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Exercise created.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create exercise."));
    },
  });
}

export function useDeleteExerciseMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (exerciseId: number) =>
      axiosClient.delete(`/exercises/${exerciseId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.detail(classroomId),
      });
      toast.success("Exercise deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete exercise."));
    },
  });
}

export function useClassroomReviewsQuery(classroomId: number) {
  return useQuery({
    queryKey: classroomKeys.reviews(classroomId),
    queryFn: async () => {
      const response = await axiosClient.get<ClassroomReview[]>(
        `/review-classrooms/classroom/${classroomId}`
      );
      return response.data;
    },
  });
}

export function useSaveClassroomReviewMutation(classroomId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ClassroomReviewPost) =>
      payload.id
        ? axiosClient.put(`/review-classrooms/${payload.id}`, payload)
        : axiosClient.post("/review-classrooms", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.reviews(classroomId),
      });
      toast.success("Classroom review saved.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save review."));
    },
  });
}

export function useExerciseDetailQuery(exerciseId: number) {
  return useQuery({
    queryKey: classroomKeys.exercise(exerciseId),
    queryFn: async () => {
      const response = await axiosClient.get<ExerciseDetail>(
        `/exercises/${exerciseId}`
      );
      return response.data;
    },
  });
}

export function useStudentSubmissionQuery(
  exerciseId: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: classroomKeys.studentSubmission(exerciseId),
    queryFn: async () => {
      const response = await axiosClient.get<StudentExercise | null>(
        `/student-exercises/exercise/${exerciseId}`
      );
      return response.data;
    },
    enabled,
  });
}

export function useExerciseSubmissionsListQuery(
  exerciseId: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: classroomKeys.submissionsList(exerciseId),
    queryFn: async () => {
      const response = await axiosClient.get<StudentExerciseWithStudent[]>(
        `/student-exercises/exercise/${exerciseId}/list`
      );
      return response.data;
    },
    enabled,
  });
}

export function useSaveStudentSubmissionMutation(exerciseId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      existingId?: number;
      file?: File | null;
      existingFileName?: string;
      existingFileUrl?: string;
      submitted: boolean;
    }) => {
      const fileUrl = input.file
        ? await uploadMediaFile(input.file, "file")
        : (input.existingFileUrl ?? "");
      const fileName = input.file
        ? input.file.name
        : (input.existingFileName ?? "");

      const body = {
        fileName,
        fileUrl,
        submitted: input.submitted,
        exerciseId,
      };
      if (input.existingId) {
        await axiosClient.put(`/student-exercises/${input.existingId}`, body);
      } else {
        await axiosClient.post("/student-exercises", body);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.studentSubmission(exerciseId),
      });
      toast.success("Submission saved.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save submission."));
    },
  });
}

export function useDeleteStudentSubmissionMutation(exerciseId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (submissionId: number) =>
      axiosClient.delete(`/student-exercises/${submissionId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: classroomKeys.studentSubmission(exerciseId),
      });
      toast.success("Submission deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete submission."));
    },
  });
}
