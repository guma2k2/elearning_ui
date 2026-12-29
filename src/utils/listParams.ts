export type SearchParams = Record<string, string | string[] | undefined>;

export function getParam(
  params: SearchParams,
  name: string
): string | undefined {
  return [params[name] ?? []].flat()[0];
}

/** The page of a list, from 0. Unknown values lead to the first page. */
export function getPageParam(params: SearchParams): number {
  const pageNum = Number(getParam(params, "pageNum"));
  return Number.isInteger(pageNum) && pageNum > 0 ? pageNum : 0;
}

/** The address of a page of a list that has at most a search. */
export function pageRoute(
  route: string,
  pageNum: number,
  keyword = ""
): string {
  const params = new URLSearchParams();
  if (keyword) params.set("keyword", keyword);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0 ? `${route}?${params.toString()}` : route;
}
