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
  const filters: SearchFilterState = {
    keyword: getSingleParam(params.keyword),
    catName: getSingleParam(params.catName),
    categoryName: getSingleParam(params.categoryName),
    topicId: getSingleParam(params.topicId),
    ratingStar: getSingleParam(params.ratingStar),
    level: getArrayParam(params.level),
    free: getArrayParam(params.free),
  };

  return <CourseSearchView filters={filters} />;
}
