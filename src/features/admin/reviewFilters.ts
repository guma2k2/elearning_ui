import { ADMIN_ROUTES, REVIEW_STATUS } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const REVIEW_VIEWS = ["waiting", "approved", "refused", "all"] as const;

export type ReviewView = (typeof REVIEW_VIEWS)[number];

const DEFAULT_VIEW: ReviewView = "waiting";

/** The API returns every status without one. */
export const REVIEW_VIEW_STATUSES = {
  waiting: REVIEW_STATUS.UNDER_REVIEW,
  approved: REVIEW_STATUS.PUBLISHED,
  refused: REVIEW_STATUS.UNPUBLISHED,
  all: undefined,
} as const satisfies Record<ReviewView, string | undefined>;

export interface ReviewFilters {
  view: ReviewView;
  keyword: string;
  pageNum: number;
}

/** Reads the filters from the address and ignores unknown values. */
export function parseReviewFilters(params: SearchParams): ReviewFilters {
  const view = getParam(params, "view");
  return {
    view: REVIEW_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    keyword: getParam(params, "keyword") ?? "",
    pageNum: getPageParam(params),
  };
}

export function reviewsRoute({
  view,
  keyword,
  pageNum,
}: ReviewFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (keyword) params.set("keyword", keyword);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.REVIEWS}?${params.toString()}`
    : ADMIN_ROUTES.REVIEWS;
}
