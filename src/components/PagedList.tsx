import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { UseQueryResult } from "@tanstack/react-query";
import { CircleCheck, type LucideIcon } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { useLastPage } from "@/hooks/useLastPage";
import type { PageResponse } from "@/types/api";

interface PagedListProps<TItem> {
  query: UseQueryResult<PageResponse<TItem>>;
  getPageRoute: (pageNum: number) => string;
  texts: { loadFailed: string; none: string; noneText: string };
  emptyIcon?: LucideIcon;
  children: (items: TItem[]) => ReactNode;
}

/** One page of a list, and what shows instead of it. */
export function PagedList<TItem>({
  query,
  getPageRoute,
  texts,
  emptyIcon = CircleCheck,
  children,
}: PagedListProps<TItem>) {
  const router = useRouter();
  const isMoving = useLastPage(query.data, getPageRoute);

  if (query.isPending || isMoving) {
    return <ListCardsSkeleton count={4} />;
  }
  if (query.isLoadingError) {
    return <LoadErrorAlert title={texts.loadFailed} onRetry={query.refetch} />;
  }

  const { content, pageNumber, totalElements, totalPages } = query.data;
  if (content.length === 0) {
    return (
      <EmptyPanel icon={emptyIcon} title={texts.none} text={texts.noneText} />
    );
  }

  return (
    <>
      {children(content)}
      {totalPages > 1 && (
        <PaginationBar
          pageNum={pageNumber}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={(nextPage) => router.push(getPageRoute(nextPage))}
        />
      )}
    </>
  );
}
