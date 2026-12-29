"use client";

import { useRouter } from "next/navigation";
import { SearchX } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { FilterChips } from "@/components/FilterChips";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { useOrdersQuery } from "@/features/admin/api/ordersApi";
import { OrderList } from "@/features/admin/components/orders/OrderList";
import { OrderSearchForm } from "@/features/admin/components/orders/OrderSearchForm";
import {
  ORDER_VIEWS,
  ordersRoute,
  type OrderFilters,
} from "@/features/admin/orderFilters";
import { useLastPage } from "@/hooks/useLastPage";
import { useMessages } from "@/i18n/LanguageProvider";

export function OrdersView({ filters }: { filters: OrderFilters }) {
  const router = useRouter();
  const { admin } = useMessages();
  const { view, orderId, from, to } = filters;
  const ordersQuery = useOrdersQuery(filters);

  const show = (changes: Partial<OrderFilters>) =>
    router.push(ordersRoute({ ...filters, pageNum: 0, ...changes }));

  const isMoving = useLastPage(ordersQuery.data, (lastPage) =>
    ordersRoute({ ...filters, pageNum: lastPage })
  );

  const renderOrders = () => {
    if (ordersQuery.isPending || isMoving) {
      return <ListCardsSkeleton count={4} />;
    }
    if (ordersQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={admin.orders.loadFailed}
          onRetry={ordersQuery.refetch}
        />
      );
    }

    const { content, pageNumber, totalElements, totalPages } =
      ordersQuery.data;
    if (content.length === 0) {
      const isFiltered = view !== "all" || orderId || from || to;
      return (
        <EmptyPanel
          icon={SearchX}
          title={isFiltered ? admin.orders.notFound : admin.orders.none}
          text={isFiltered ? admin.orders.notFoundText : undefined}
        />
      );
    }

    return (
      <>
        <OrderList orders={content} />
        {totalPages > 1 && (
          <PaginationBar
            pageNum={pageNumber}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(nextPage) => show({ pageNum: nextPage })}
          />
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">{admin.menu.orders}</h1>
      <FilterChips
        label={admin.show}
        options={ORDER_VIEWS.map((value) => ({
          value,
          label: admin.orders.views[value],
        }))}
        value={view}
        onChange={(nextView) => show({ view: nextView })}
      />
      <OrderSearchForm search={{ orderId, from, to }} onSearch={show} />
      {renderOrders()}
    </div>
  );
}
