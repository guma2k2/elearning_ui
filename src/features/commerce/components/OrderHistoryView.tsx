"use client";

import { useState } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/Tabs";
import { useUserOrdersQuery } from "@/features/commerce/api/commerceApi";
import { CommercePage } from "@/features/commerce/components/CommercePage";
import { EmptyPanel } from "@/features/commerce/components/EmptyPanel";
import { OrderCard } from "@/features/commerce/components/OrderCard";
import {
  ORDER_TABS,
  getOrderKind,
  type OrderTab,
} from "@/features/commerce/orderKind";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Order } from "@/types/order";
import { ROUTES } from "@/utils/constants";

function OrderTabs({ orders }: { orders: Order[] }) {
  const { orders: texts } = useMessages();
  const [selectedTab, setSelectedTab] = useState<OrderTab>("all");
  const shownOrders = orders.filter(
    (order) => selectedTab === "all" || getOrderKind(order).tab === selectedTab
  );

  return (
    <Tabs
      value={selectedTab}
      onValueChange={(value) => setSelectedTab(value as OrderTab)}
    >
      <TabsList aria-label={texts.tabsLabel}>
        {ORDER_TABS.map((tab) => (
          <TabsTrigger key={tab} value={tab}>
            {texts.tabs[tab]}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={selectedTab}>
        {shownOrders.length > 0 ? (
          <ul className="space-y-3">
            {shownOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ul>
        ) : (
          <p className="py-2 text-muted-foreground">{texts.noneInTab}</p>
        )}
      </TabsContent>
    </Tabs>
  );
}

export function OrderHistoryView() {
  const { common, header, orders } = useMessages();
  const ordersQuery = useUserOrdersQuery();

  const renderContent = () => {
    if (ordersQuery.isPending) {
      return (
        <div
          aria-busy="true"
          aria-label={common.loading}
          className="space-y-3"
        >
          <Skeleton className="mb-6 h-10 w-72 max-w-full" />
          {[1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-20 rounded-xl" />
          ))}
        </div>
      );
    }
    if (ordersQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={orders.loadFailed}
          onRetry={ordersQuery.refetch}
        />
      );
    }
    if (ordersQuery.data.length === 0) {
      return (
        <EmptyPanel
          icon={ReceiptText}
          title={orders.emptyTitle}
          text={orders.emptyText}
        >
          <Button size="lg" asChild>
            <Link href={ROUTES.COURSES_SEARCH}>{common.findCourse}</Link>
          </Button>
        </EmptyPanel>
      );
    }
    return <OrderTabs orders={ordersQuery.data} />;
  };

  return (
    <CommercePage title={header.purchaseHistory}>
      {renderContent()}
    </CommercePage>
  );
}
