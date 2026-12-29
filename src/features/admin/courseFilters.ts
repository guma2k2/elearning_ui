import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const COURSE_VIEWS = [
  "inReview",
  "edited",
  "onSale",
  "notOnSale",
  "all",
] as const;

export type CourseView = (typeof COURSE_VIEWS)[number];

const DEFAULT_VIEW: CourseView = "inReview";

/** What the API needs for each filter. */
export const VIEW_QUERIES = {
  inReview: { status: COURSE_STATUS.UNDER_REVIEW },
  edited: { editedSinceReview: true },
  onSale: { status: COURSE_STATUS.PUBLISHED },
  notOnSale: { status: COURSE_STATUS.UNPUBLISHED },
  all: {},
} as const satisfies Record<CourseView, object>;

export interface AdminCourseFilters {
  view: CourseView;
  keyword: string;
  pageNum: number;
}

/** Reads the filters from the address and ignores unknown values. */
export function parseAdminCourseFilters(
  params: SearchParams
): AdminCourseFilters {
  const view = getParam(params, "view");
  return {
    view: COURSE_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    keyword: getParam(params, "keyword") ?? "",
    pageNum: getPageParam(params),
  };
}

export function adminCoursesRoute({
  view,
  keyword,
  pageNum,
}: AdminCourseFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (keyword) params.set("keyword", keyword);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.COURSES}?${params.toString()}`
    : ADMIN_ROUTES.COURSES;
}
