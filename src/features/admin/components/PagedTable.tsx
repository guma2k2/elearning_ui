import type { UseQueryResult } from "@tanstack/react-query";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { PaginationBar } from "@/components/ui/PaginationBar";
import type { PageResponse } from "@/types/api";

interface PagedTableProps<TRow> {
  query: UseQueryResult<PageResponse<TRow>>;
  label: string;
  columns: ReadonlyArray<DataTableColumn<TRow>>;
  emptyMessage: string;
  errorTitle: string;
  onPageChange: (pageNum: number) => void;
}

/** One page of a list, with its loading, empty and failed states. */
export function PagedTable<TRow extends { id: number | string }>({
  query,
  label,
  columns,
  emptyMessage,
  errorTitle,
  onPageChange,
}: PagedTableProps<TRow>) {
  if (query.isLoadingError) {
    return <LoadErrorAlert title={errorTitle} onRetry={query.refetch} />;
  }

  return (
    <div>
      <DataTable
        label={label}
        columns={columns}
        rows={query.data?.content ?? []}
        getRowKey={(row) => row.id}
        emptyMessage={emptyMessage}
        isLoading={query.isPending}
      />
      {query.data && (
        <PaginationBar
          pageNum={query.data.pageNumber}
          totalPages={query.data.totalPages}
          totalElements={query.data.totalElements}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
