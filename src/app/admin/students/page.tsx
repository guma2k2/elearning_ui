import { StudentsView } from "@/features/admin/components/people/StudentsView";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

interface AdminStudentsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminStudentsPage({ searchParams }: AdminStudentsPageProps) {
  const params = await searchParams;
  return (
    <StudentsView
      filters={{
        keyword: getParam(params, "keyword") ?? "",
        pageNum: getPageParam(params),
      }}
    />
  );
}
