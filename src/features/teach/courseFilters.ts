import type { PublicationStatus } from "@/types/course";
import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";

export interface CourseFilters {
  keyword: string;
  /** Undefined shows every status. */
  status?: PublicationStatus;
  pageNum: number;
}

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the filters from the address and ignores unknown values. */
export function parseCourseFilters(params: SearchParams): CourseFilters {
  const getFirst = (name: string) => [params[name] ?? []].flat()[0];
  const status = getFirst("status");
  const pageNum = Number(getFirst("pageNum"));

  return {
    keyword: getFirst("keyword") ?? "",
    status: Object.values(COURSE_STATUS).find((value) => value === status),
    pageNum: Number.isInteger(pageNum) && pageNum > 0 ? pageNum : 0,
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
