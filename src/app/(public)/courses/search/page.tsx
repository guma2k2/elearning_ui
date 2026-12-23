import {
  CourseSearchView,
  type SearchFilterState,
} from "@/features/catalog/components/CourseSearchView";

type SearchParamValue = string | string[] | undefined;

interface CourseSearchPageProps {
  searchParams: Promise<Record<string, SearchParamValue>>;
}

function getSingleParam(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function getArrayParam(value: SearchParamValue): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export default async function CourseSearchPage({
  searchParams,
}: CourseSearchPageProps) {
  const params = await searchParams;
  const pageNum = Number(getSingleParam(params.pageNum));
  const filters: SearchFilterState = {
    keyword: getSingleParam(params.keyword),
    catName: getSingleParam(params.catName),
    categoryName: getSingleParam(params.categoryName),
    topicId: getSingleParam(params.topicId),
    ratingStar: getSingleParam(params.ratingStar),
    free: getArrayParam(params.free),
    pageNum: Number.isInteger(pageNum) && pageNum > 0 ? pageNum : 0,
  };

  return <CourseSearchView filters={filters} />;
}
