import { CourseSearchView } from "@/features/catalog/components/CourseSearchView";
import {
  parseSearchFilters,
  type SearchParams,
} from "@/features/catalog/searchFilters";

interface CourseSearchPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function CourseSearchPage({
  searchParams,
}: CourseSearchPageProps) {
  return <CourseSearchView filters={parseSearchFilters(await searchParams)} />;
}
