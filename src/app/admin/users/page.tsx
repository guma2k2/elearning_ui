import { StaffView } from "@/features/admin/components/people/StaffView";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

interface AdminUsersPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const params = await searchParams;
  return (
    <StaffView
      filters={{
        keyword: getParam(params, "keyword") ?? "",
        pageNum: getPageParam(params),
      }}
    />
  );
}
