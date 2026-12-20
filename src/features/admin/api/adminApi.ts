"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminKeys } from "@/features/admin/api/adminKeys";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type {
  AdminStudent,
  AdminUser,
  AdminUserPost,
  CategoryPost,
  CouponPost,
  CourseAdminPayload,
  CourseAssignPromotion,
  CourseStatistic,
  DashboardStats,
  LecturePost,
  PageResponse,
  Promotion,
  PromotionPost,
  QuestionPost,
  QuizPost,
  SectionPost,
  TimeStatistic,
  Topic,
  TopicPost,
} from "@/types/admin";
import type { AuthUser } from "@/types/auth";
import type { Coupon } from "@/types/cart";
import type { Category, CategoryWithChildren } from "@/types/category";
import type { Course } from "@/types/course";
import type { AnswerLecturePost, QuestionLecture } from "@/types/learning";
import type { Order } from "@/types/order";
import type { Review } from "@/types/review";
import { uploadMediaFile } from "@/utils/media";

function triggerExcelDownload(blobData: Blob, fileName: string) {
  const blob = new Blob([blobData], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Dashboard & Statistics
export function useDashboardStatsQuery() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: async () => {
      const res = await axiosClient.get<DashboardStats>("/statistic/dashboard");
      return res.data;
    },
  });
}

export function useTimeStatisticsQuery(year: number) {
  return useQuery({
    queryKey: adminKeys.timeStats(year),
    queryFn: async () => {
      const res = await axiosClient.get<TimeStatistic[]>("/statistic/time", {
        params: { year },
      });
      return res.data;
    },
  });
}

export function useCourseStatisticsQuery(year: number) {
  return useQuery({
    queryKey: adminKeys.courseStats(year),
    queryFn: async () => {
      const res = await axiosClient.get<CourseStatistic[]>(
        "/statistic/course",
        { params: { year } }
      );
      return res.data;
    },
  });
}

export function useExportTimeStatsMutation() {
  return useMutation({
    mutationFn: async (data: TimeStatistic[]) => {
      const res = await axiosClient.post<Blob>("/statistic/time/export", data, {
        responseType: "blob",
      });
      triggerExcelDownload(res.data, "revenue-statistics.xlsx");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Export failed.")),
  });
}

export function useExportCourseStatsMutation() {
  return useMutation({
    mutationFn: async (data: CourseStatistic[]) => {
      const res = await axiosClient.post<Blob>(
        "/statistic/course/export",
        data,
        { responseType: "blob" }
      );
      triggerExcelDownload(res.data, "course-statistics.xlsx");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Export failed.")),
  });
}

// Users
export function useAdminUsersQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.users(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminUser>>(
        "/admin/users/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useSaveAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id?: number;
      payload: Omit<AdminUserPost, "photo">;
      avatarFile?: File | null;
    }) => {
      const photo = input.avatarFile
        ? await uploadMediaFile(input.avatarFile, "image")
        : "";
      const body = { ...input.payload, photo };
      return input.id
        ? axiosClient.put(`/admin/users/${input.id}`, body)
        : axiosClient.post("/admin/users", body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
      toast.success("User saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save user.")),
  });
}

export function useDeleteAdminUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/users/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
      toast.success("User deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete user.")),
  });
}

export function useToggleAdminUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) =>
      axiosClient.put(`/admin/users/${id}/status/${status}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
      toast.success("User status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

export function useUpdateAdminProfileMutation() {
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: async (input: {
      id: number;
      payload: Omit<AdminUserPost, "photo">;
      avatarFile?: File | null;
    }) => {
      const photo = input.avatarFile
        ? await uploadMediaFile(input.avatarFile, "image")
        : "";
      const res = await axiosClient.put<AuthUser>(`/admin/users/${input.id}`, {
        ...input.payload,
        photo,
      });
      await authBffClient.put("/session", res.data);
      return res.data;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      toast.success("Profile updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update profile.")),
  });
}

// Students
export function useAdminStudentsQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.students(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminStudent>>(
        "/admin/students/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useToggleStudentStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) =>
      axiosClient.put(`/admin/students/${id}/status/${status}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "students"] });
      toast.success("Student status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

// Categories
export function useAdminCategoriesQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.categories(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Category>>(
        "/admin/category/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useAdminParentCategoriesQuery() {
  return useQuery({
    queryKey: adminKeys.parentCategories(),
    queryFn: async () => {
      const res = await axiosClient.get<CategoryWithChildren[]>(
        "/category/parents"
      );
      return res.data;
    },
  });
}

export function useSaveCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: CategoryPost }) =>
      id
        ? axiosClient.put(`/admin/category/${id}`, payload)
        : axiosClient.post("/admin/category", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
      void queryClient.invalidateQueries({ queryKey: adminKeys.parentCategories() });
      toast.success("Category saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save category.")),
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/category/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
      void queryClient.invalidateQueries({ queryKey: adminKeys.parentCategories() });
      toast.success("Category deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete category.")),
  });
}

// Topics
export function useAdminTopicsQuery(
  pageNum: number,
  pageSize: number,
  keyword: string
) {
  return useQuery({
    queryKey: adminKeys.topics(pageNum, pageSize, keyword),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Topic>>(
        "/admin/topics/paging",
        { params: { pageNum, pageSize, ...(keyword ? { keyword } : {}) } }
      );
      return res.data;
    },
  });
}

export function useTopicsByCategoryQuery(catId?: number) {
  return useQuery({
    queryKey: adminKeys.topicsByCategory(catId ?? 0),
    queryFn: async () => {
      const res = await axiosClient.get<Topic[]>(`/topics/category/${catId}`);
      return res.data;
    },
    enabled: catId !== undefined && catId > 0,
  });
}

export function useSaveTopicMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: TopicPost }) =>
      id
        ? axiosClient.put(`/admin/topics/${id}`, payload)
        : axiosClient.post("/admin/topics", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "topics"] });
      toast.success("Topic saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save topic.")),
  });
}

export function useDeleteTopicMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/topics/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "topics"] });
      toast.success("Topic deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete topic.")),
  });
}

// Courses & Curriculum
export function useAdminCoursesQuery(
  pageNum: number,
  pageSize: number,
  keyword: string,
  status: string
) {
  return useQuery({
    queryKey: adminKeys.courses(pageNum, pageSize, keyword, status),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Course>>(
        "/admin/courses/paging",
        {
          params: {
            pageNum,
            pageSize,
            ...(keyword ? { keyword } : {}),
            ...(status && status !== "ALL" ? { status } : {}),
          },
        }
      );
      return res.data;
    },
  });
}

export function useAdminCourseDetailQuery(courseId: number) {
  return useQuery({
    queryKey: adminKeys.courseDetail(courseId),
    queryFn: async () => {
      const res = await axiosClient.get<Course>(`/courses/${courseId}`);
      return res.data;
    },
  });
}

export function useCreateCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CourseAdminPayload) =>
      axiosClient.post("/admin/courses", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "courses"] });
      toast.success("Course created.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to create course.")),
  });
}

export function useUpdateCourseMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      payload: CourseAdminPayload;
      imageFile?: File | null;
    }) => {
      const image = input.imageFile
        ? await uploadMediaFile(input.imageFile, "image")
        : input.payload.image;
      await axiosClient.put(`/admin/courses/${courseId}`, {
        ...input.payload,
        image,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.courseDetail(courseId) });
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "courses"] });
      toast.success("Course updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update course.")),
  });
}

export function useUpdateCourseStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: string;
      reason: string;
    }) => axiosClient.put(`/admin/courses/${id}/status`, { status, reason }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "courses"] });
      toast.success("Course status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

export function useDeleteCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/courses/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "courses"] });
      toast.success("Course deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete course.")),
  });
}

export function useSaveSectionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: SectionPost }) =>
      id
        ? axiosClient.put(`/admin/sections/${id}`, payload)
        : axiosClient.post("/admin/sections", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.courseDetail(courseId) });
      toast.success("Section saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save section.")),
  });
}

export function useSaveLectureMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id?: number;
      payload: LecturePost;
      videoFile?: File | null;
    }) => {
      const video = input.videoFile
        ? await uploadMediaFile(input.videoFile, "video")
        : input.payload.video;
      const body = { ...input.payload, video };
      return input.id
        ? axiosClient.put(`/admin/lectures/${input.id}`, body)
        : axiosClient.post("/admin/lectures", body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.courseDetail(courseId) });
      toast.success("Lecture saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save lecture.")),
  });
}

export function useSaveQuizMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: QuizPost }) =>
      id
        ? axiosClient.put(`/admin/quizzes/${id}`, payload)
        : axiosClient.post("/admin/quizzes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.courseDetail(courseId) });
      toast.success("Quiz saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save quiz.")),
  });
}

export function useSaveQuestionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: QuestionPost }) =>
      id
        ? axiosClient.put(`/admin/questions/${id}`, payload)
        : axiosClient.post("/admin/questions", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.courseDetail(courseId) });
      toast.success("Question saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save question.")),
  });
}

// Instructor Q&A
export function useAdminCourseQuestionsQuery(courseId: number) {
  return useQuery({
    queryKey: adminKeys.courseQuestions(courseId),
    queryFn: async () => {
      const res = await axiosClient.get<QuestionLecture[]>(
        `/question-lecture/course/${courseId}`
      );
      return res.data;
    },
  });
}

export function useCreateInstructorAnswerMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AnswerLecturePost) =>
      axiosClient.post("/user-answer", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.courseQuestions(courseId),
      });
      toast.success("Reply sent.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to send reply.")),
  });
}

export function useDeleteInstructorAnswerMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answerId: number) =>
      axiosClient.delete(`/user-answer/${answerId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.courseQuestions(courseId),
      });
      toast.success("Reply deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete reply.")),
  });
}

// Coupons
export function useAdminCouponsQuery(pageNum: number, pageSize: number) {
  return useQuery({
    queryKey: adminKeys.coupons(pageNum, pageSize),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Coupon>>(
        "/admin/coupons/paging",
        { params: { pageNum, pageSize } }
      );
      return res.data;
    },
  });
}

export function useSaveCouponMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: CouponPost }) =>
      id
        ? axiosClient.put(`/admin/coupons/${id}`, payload)
        : axiosClient.post("/admin/coupons", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "coupons"] });
      toast.success("Coupon saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save coupon.")),
  });
}

export function useDeleteCouponMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/coupons/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "coupons"] });
      toast.success("Coupon deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete coupon.")),
  });
}

// Promotions
export function useAdminPromotionsQuery(pageNum: number, pageSize: number) {
  return useQuery({
    queryKey: adminKeys.promotions(pageNum, pageSize),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Promotion>>(
        "/admin/promotions/paging",
        { params: { pageNum, pageSize } }
      );
      return res.data;
    },
  });
}

export function useSavePromotionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: PromotionPost }) =>
      id
        ? axiosClient.put(`/admin/promotions/${id}`, payload)
        : axiosClient.post("/admin/promotions", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "promotions"] });
      toast.success("Promotion saved.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to save promotion.")),
  });
}

export function useDeletePromotionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/promotions/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "promotions"] });
      toast.success("Promotion deleted.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete promotion.")),
  });
}

export function usePromotionCoursesQuery(promotionId: number) {
  return useQuery({
    queryKey: adminKeys.promotionCourses(promotionId),
    queryFn: async () => {
      const res = await axiosClient.get<CourseAssignPromotion[]>(
        `/admin/courses/promotions/${promotionId}`
      );
      return res.data;
    },
  });
}

export function useToggleCoursePromotionMutation(promotionId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ courseId, assign }: { courseId: number; assign: boolean }) =>
      assign
        ? axiosClient.post(
            `/admin/add/course/${courseId}/to/promotion/${promotionId}`
          )
        : axiosClient.delete(
            `/admin/remove/course/${courseId}/from/promotion/${promotionId}`
          ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.promotionCourses(promotionId),
      });
      toast.success("Promotion assignment updated.");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Unable to update assignment.")),
  });
}

// Orders
export function useAdminOrdersQuery(
  pageNum: number,
  pageSize: number,
  keyword: string,
  status: string
) {
  return useQuery({
    queryKey: adminKeys.orders(pageNum, pageSize, keyword, status),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Order>>(
        "/admin/orders/paging",
        {
          params: {
            pageNum,
            pageSize,
            ...(keyword ? { keyword } : {}),
            ...(status && status !== "ALL" ? { status } : {}),
          },
        }
      );
      return res.data;
    },
  });
}

export function useUpdateAdminOrderStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: string;
      reason: string;
    }) => axiosClient.put(`/admin/orders/${id}/status`, { status, reason }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "orders"] });
      toast.success("Order status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}

// Reviews
export function useAdminReviewsQuery(
  pageNum: number,
  pageSize: number,
  keyword: string,
  status: string
) {
  return useQuery({
    queryKey: adminKeys.reviews(pageNum, pageSize, keyword, status),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<Review>>(
        "/admin/reviews/paging",
        {
          params: {
            pageNum,
            pageSize,
            ...(keyword ? { keyword } : {}),
            ...(status && status !== "ALL" ? { status } : {}),
          },
        }
      );
      return res.data;
    },
  });
}

export function useUpdateAdminReviewStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: string;
      reason: string;
    }) => axiosClient.put(`/admin/reviews/${id}/status`, { status, reason }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "reviews"] });
      toast.success("Review status updated.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update status.")),
  });
}
