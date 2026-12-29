import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

interface EarningsPanelProps<TData> {
  title: string;
  query: UseQueryResult<TData>;
  loadFailed: string;
  /** Next to the title. */
  action?: ReactNode;
  children: (data: TData) => ReactNode;
}

export function EarningsPanel<TData>({
  title,
  query,
  loadFailed,
  action,
  children,
}: EarningsPanelProps<TData>) {
  const { common } = useMessages();

  const renderContent = () => {
    if (query.isPending) {
      return (
        <div aria-busy="true" aria-label={common.loading} className="space-y-3">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      );
    }
    if (query.isLoadingError) {
      return <LoadErrorAlert title={loadFailed} onRetry={query.refetch} />;
    }
    return children(query.data);
  };

  return (
    <section
      aria-label={title}
      className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm"
    >
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {renderContent()}
    </section>
  );
}
