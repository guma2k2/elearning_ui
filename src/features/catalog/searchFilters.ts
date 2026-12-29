import {
  COURSE_LEVEL_VALUES,
  RATING_FILTER_VALUES,
  ROUTES,
  type CourseLevel,
} from "@/utils/constants";

type RatingFilter = (typeof RATING_FILTER_VALUES)[number];

export interface SearchFilters {
  keyword?: string;
  /** A parent category, or a child category without its parent. */
  catName?: string;
  /** The chosen child of the category. */
  categoryName?: string;
  ratingStar?: RatingFilter;
  levels: CourseLevel[];
  /** Undefined shows free and paid courses. */
  free?: boolean;
  pageNum: number;
}

export type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the filters from the address and ignores unknown values. */
export function parseSearchFilters(params: SearchParams): SearchFilters {
  const getAll = (name: string) => [params[name] ?? []].flat();
  const getFirst = (name: string) => getAll(name)[0] || undefined;

  const catName = getFirst("catName");
  const categoryName = getFirst("categoryName");
  const ratingStar = getFirst("ratingStar");
  const isFree = getAll("free").includes("true");
  const isPaid = getAll("free").includes("false");
  const pageNum = Number(getFirst("pageNum"));

  return {
    keyword: getFirst("keyword"),
    catName: catName ?? categoryName,
    categoryName: catName && categoryName,
    ratingStar: RATING_FILTER_VALUES.find((value) => value === ratingStar),
    levels: COURSE_LEVEL_VALUES.filter((level) =>
      getAll("level").includes(level)
    ),
    free: isFree === isPaid ? undefined : isFree,
    pageNum: Number.isInteger(pageNum) && pageNum > 0 ? pageNum : 0,
  };
}

function createParams({
  keyword,
  ratingStar,
  levels,
  free,
}: SearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (keyword) params.set("keyword", keyword);
  if (ratingStar) params.set("ratingStar", ratingStar);
  for (const level of levels) params.append("level", level);
  if (free !== undefined) params.set("free", String(free));
  return params;
}

export function searchRoute(filters: SearchFilters): string {
  const params = createParams(filters);
  if (filters.catName) params.set("catName", filters.catName);
  if (filters.categoryName) params.set("categoryName", filters.categoryName);
  if (filters.pageNum > 0) params.set("pageNum", String(filters.pageNum));
  return params.size > 0
    ? `${ROUTES.COURSES_SEARCH}?${params.toString()}`
    : ROUTES.COURSES_SEARCH;
}

/** The API has one category filter, which matches parents and children. */
export function searchApiQuery(filters: SearchFilters): string {
  const params = createParams(filters);
  const category = filters.categoryName ?? filters.catName;
  if (category) params.set("categoryName", category);
  params.set("pageNum", String(filters.pageNum));
  return params.toString();
}
