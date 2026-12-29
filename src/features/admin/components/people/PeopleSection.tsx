import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { UseQueryResult } from "@tanstack/react-query";
import { SearchX, type LucideIcon } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { SearchForm } from "@/components/SearchForm";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { PaginationBar } from "@/components/ui/PaginationBar";
import type { PeopleFilters, Person } from "@/features/admin/api/peopleApi";
import { useLastPage } from "@/hooks/useLastPage";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PageResponse } from "@/types/api";
import { pageRoute } from "@/utils/listParams";

interface PeopleSectionProps<TPerson extends Person> {
  /** Of the page with this list. */
  route: string;
  filters: PeopleFilters;
  query: UseQueryResult<PageResponse<TPerson>>;
  icon: LucideIcon;
  texts: { loadFailed: string; none: string; notFound: string };
  children: (people: readonly TPerson[]) => ReactNode;
}

/** Search, list and pages, in every state. */
export function PeopleSection<TPerson extends Person>({
  route,
  filters: { keyword },
  query,
  icon,
  texts,
  children,
}: PeopleSectionProps<TPerson>) {
  const router = useRouter();
  const { admin } = useMessages();
  const getPageRoute = (pageNum: number) => pageRoute(route, pageNum, keyword);
  const isMoving = useLastPage(query.data, getPageRoute);

  const renderPeople = () => {
    if (query.isPending || isMoving) return <ListCardsSkeleton count={4} />;
    if (query.isLoadingError) {
      return <LoadErrorAlert title={texts.loadFailed} onRetry={query.refetch} />;
    }

    const { content, pageNumber, totalElements, totalPages } = query.data;
    if (content.length === 0) {
      return keyword ? (
        <EmptyPanel
          icon={SearchX}
          title={texts.notFound}
          text={admin.people.notFoundText}
        />
      ) : (
        <EmptyPanel icon={icon} title={texts.none} />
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
  };

  return (
    <>
      <div className="flex">
        <SearchForm
          label={admin.people.search}
          keyword={keyword}
          onSearch={(nextKeyword) =>
            router.push(pageRoute(route, 0, nextKeyword))
          }
        />
      </div>
      {renderPeople()}
    </>
  );
}
