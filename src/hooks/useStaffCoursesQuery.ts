"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PageResponse } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { STAFF_COURSES_QUERY_KEY } from "@/utils/constants";

interface StaffCoursesFilters {
  pageNum: number;
  pageSize: number;
  keyword?: string;
  /** Undefined shows every status. */
  status?: string;
  /** Only courses on sale that were edited after an admin checked them. */
  editedSinceReview?: boolean;
}

/** Admins get every course, instructors only their own. */
export function useStaffCoursesQuery(filters: StaffCoursesFilters) {
  return useQuery({
    queryKey: [...STAFF_COURSES_QUERY_KEY, filters],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<AdminCourse>>(
        "/admin/courses/paging",
        { params: { ...filters, keyword: filters.keyword || undefined } }
      );
      return response.data;
    },
    // The status also changes in the course editor and by an admin.
    staleTime: 0,
  });
}
