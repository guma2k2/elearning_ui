"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { adminKeys } from "@/features/admin/api/adminKeys";
import { useApplyProfileUpdate } from "@/hooks/useApplyProfileUpdate";
import { useEndSession } from "@/hooks/useEndSession";
import { axiosClient } from "@/services/axiosClient";
import { downloadExcel } from "@/services/downloadExcel";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
  type PageResponse,
} from "@/types/api";
import type {
  AdminCoupon,
  AdminOrder,
  AdminStudent,
  AdminUser,
  AdminUserPayload,
  CategoryPost,
  ChangeOwnEmailRequest,
  CouponPost,
  CourseAssignPromotion,
  CourseCreateInput,
  CourseStatistic,
  DashboardStats,
  OrderFilters,
  Promotion,
  PromotionPost,
  TimeStatistic,
} from "@/types/admin";
import type { AuthUser, ChangePasswordRequest } from "@/types/auth";
import type { Category, CategoryWithChildren } from "@/types/category";
import type { AdminReview } from "@/types/review";
import { ORDER_STATUS, STAFF_COURSES_QUERY_KEY } from "@/utils/constants";
import { getBrowserTimeZone } from "@/utils/format";
import { uploadImage } from "@/utils/media";

function getYearRange(year: number) {
  return { from: `${year}-01-01T00:00:00`, to: `${year}-12-31T23:59:59` };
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
        { params: getYearRange(year) }
      );
      return res.data;
    },
  });
}

export function useExportTimeStatsMutation() {
  return useMutation({
    mutationFn: (year: number) =>
      downloadExcel("/statistic/time/export", { year }, "revenue-statistics.xlsx"),
    onError: (err) => toast.error(getApiErrorMessage(err, "Export failed.")),
  });
}

export function useExportCourseStatsMutation() {
  return useMutation({
    mutationFn: (year: number) =>
      downloadExcel("/statistic/course/export", getYearRange(year), "course-statistics.xlsx"),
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
      payload: Omit<AdminUserPayload, "photo">;
      avatarFile?: File | null;
    }) => {
      const photo = input.avatarFile
        ? await uploadImage(input.avatarFile)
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
    onSuccess: () => toast.success("User deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete user.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] });
    },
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
  const applyProfileUpdate = useApplyProfileUpdate();
  return useMutation({
    mutationFn: async (input: {
      id: number;
      payload: Omit<AdminUserPayload, "photo">;
      avatarFile?: File | null;
    }) => {
      const photo = input.avatarFile
        ? await uploadImage(input.avatarFile)
        : "";
      const res = await axiosClient.put<AuthUser>(`/admin/users/${input.id}`, {
        ...input.payload,
        photo,
      });
      await applyProfileUpdate(res.data);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to update profile.")),
  });
}

export function useChangeOwnPasswordMutation() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      axiosClient.put("/admin/users/password", data),
    onSuccess: () => toast.success("Password changed."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to change password.")),
  });
}

export function useChangeOwnEmailMutation() {
  const endSession = useEndSession();
  return useMutation({
    mutationFn: (data: ChangeOwnEmailRequest) =>
      axiosClient.put("/admin/users/email", data),
    onSuccess: () => {
      toast.success("Email changed. Please sign in with your new email.");
      return endSession();
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to change email.")),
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

/** Also finds hidden categories, which the list of parents leaves out. */
export function useAdminCategoryQuery(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.category(id ?? 0),
    queryFn: async () => {
      const res = await axiosClient.get<Category>(`/admin/category/${id}`);
      return res.data;
    },
    enabled: id !== undefined,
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
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "category"] });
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
    onSuccess: () => toast.success("Category deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete category.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "categories"] });
      void queryClient.invalidateQueries({ queryKey: adminKeys.parentCategories() });
    },
  });
}

// Courses
export function useCreateCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CourseCreateInput) =>
      axiosClient.post("/admin/courses", input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: STAFF_COURSES_QUERY_KEY });
      toast.success("Course created.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to create course.")),
  });
}

export function useDeleteCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => axiosClient.delete(`/admin/courses/${id}`),
    onSuccess: () => toast.success("Course deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete course.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: STAFF_COURSES_QUERY_KEY });
    },
  });
}

// Coupons
export function useAdminCouponsQuery(pageNum: number, pageSize: number) {
  return useQuery({
    queryKey: adminKeys.coupons(pageNum, pageSize),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminCoupon>>(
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
    onSuccess: () => toast.success("Coupon deleted."),
    onError: (err) => toast.error(getApiErrorMessage(err, "Unable to delete coupon.")),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "coupons"] });
    },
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
      toast.success("Promotion assignment updated.");
      return queryClient.invalidateQueries({
        queryKey: adminKeys.promotionCourses(promotionId),
      });
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Unable to update assignment.")),
  });
}

// Orders
export function useAdminOrdersQuery(
  pageNum: number,
  pageSize: number,
  filters: OrderFilters
) {
  return useQuery({
    queryKey: adminKeys.orders(pageNum, pageSize, filters),
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminOrder>>(
        "/admin/orders/paging",
        {
          params: {
            pageNum,
            pageSize,
            ...(filters.from && { from: `${filters.from}T00:00:00` }),
            ...(filters.to && { to: `${filters.to}T23:59:59` }),
            timezone: getBrowserTimeZone(),
            ...(filters.orderId && { orderId: filters.orderId }),
            ...(filters.status !== "ALL" && { status: filters.status }),
          },
        }
      );
      return res.data;
    },
  });
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();
  const invalidateOrders = () =>
    queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "orders"] });
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      axiosClient.put(`/admin/orders/${id}/status`, {
        status: ORDER_STATUS.FAILURE,
        reason,
      }),
    onSuccess: () => {
      void invalidateOrders();
      toast.success("Order cancelled.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Unable to cancel the order."));
      if (getApiErrorCode(err) === API_ERROR_CODES.INVALID_ORDER_STATUS) {
        void invalidateOrders();
      }
    },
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
      const res = await axiosClient.get<PageResponse<AdminReview>>(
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
