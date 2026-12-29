import type { PublicationStatus } from "@/types/course";
import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export interface CourseFilters {
  keyword: string;
  /** Undefined shows every status. */
  status?: PublicationStatus;
  pageNum: number;
}

/** Reads the filters from the address and ignores unknown values. */
export function parseCourseFilters(params: SearchParams): CourseFilters {
  const status = getParam(params, "status");

  return {
    keyword: getParam(params, "keyword") ?? "",
    status: Object.values(COURSE_STATUS).find((value) => value === status),
    pageNum: getPageParam(params),
  };
}

export function coursesRoute({
  keyword,
  status,
  pageNum,
}: CourseFilters): string {
  const params = new URLSearchParams();
  if (keyword) params.set("keyword", keyword);
  if (status) params.set("status", status);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.COURSES}?${params.toString()}`
    : ADMIN_ROUTES.COURSES;
}
