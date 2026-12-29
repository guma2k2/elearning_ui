import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { NotificationItem } from "@/components/layout/NotificationItem";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useMarkAllReadMutation,
  useNotificationsQuery,
} from "@/hooks/useNotifications";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { joinPages } from "@/utils/pages";

/** What the menu of the bell shows while it is open. */
export function NotificationList({ unreadCount }: { unreadCount: number }) {
  const { notifications: texts } = useMessages();
  const query = useNotificationsQuery();
  const markAllMutation = useMarkAllReadMutation();
  const submitOnce = useSubmitOnce(markAllMutation.isPending);
  const notifications = joinPages(query.data?.pages);
  const hasUnread = unreadCount > 0 || notifications.some(({ read }) => !read);

  const renderList = () => {
    if (query.isPending) {
      return (
        <div className="space-y-3 p-4" aria-busy="true">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      );
    }
    if (query.isLoadingError) {
      return (
        <div className="p-4">
          <LoadErrorAlert title={texts.loadFailed} onRetry={query.refetch} />
        </div>
      );
    }
    if (notifications.length === 0 && !query.hasNextPage) {
      return (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          {texts.empty}
        </p>
      );
    }
    return (
      <div className="max-h-[min(24rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain">
        <ul className="divide-y">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))}
        </ul>
        {query.isFetchNextPageError ? (
          <div className="border-t p-4">
            <LoadErrorAlert
              title={texts.loadFailed}
              onRetry={query.fetchNextPage}
            />
          </div>
        ) : (
          query.hasNextPage && (
            <div className="border-t p-2 text-center">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={query.isFetchingNextPage}
                onClick={() => void query.fetchNextPage()}
              >
                {texts.loadMore}
              </Button>
            </div>
          )
        )}
      </div>
    );
  };

  return (
    <>
      <div className="flex h-12 items-center justify-between gap-3 border-b px-4">
        <h2 className="text-sm font-semibold">{texts.title}</h2>
        {hasUnread && (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0"
            disabled={markAllMutation.isPending}
            onClick={() => submitOnce(() => markAllMutation.mutate())}
          >
            {texts.markAllRead}
          </Button>
        )}
      </div>
      {markAllMutation.isError && (
        <div className="border-b p-4">
          <Alert variant="destructive" title={texts.markAllFailed} />
        </div>
      )}
      {renderList()}
    </>
  );
}
