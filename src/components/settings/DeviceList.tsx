import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { DeviceRow } from "@/components/settings/DeviceRow";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useEndOtherDevicesMutation,
  useSessionsQuery,
} from "@/hooks/useSessions";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

const FIRST_DEVICES = 10;

export function DeviceList({ isOpen }: { isOpen: boolean }) {
  const { apiErrors, auth, common, devices } = useMessages();
  const { data: sessions, isError, refetch } = useSessionsQuery(isOpen);
  const endOthersMutation = useEndOtherDevicesMutation();
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const renderList = () => {
    if (isError) {
      return <LoadErrorAlert title={devices.loadFailed} onRetry={refetch} />;
    }
    if (!sessions) {
      return (
        <div aria-busy="true" aria-label={common.loading} className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      );
    }
    // The API sends them last used first.
    const sorted = [
      ...sessions.filter((session) => session.current),
      ...sessions.filter((session) => !session.current),
    ];
    const isCut = !isShowingAll && sorted.length > FIRST_DEVICES;
    return (
      <>
        <ul className="divide-y border-y">
          {(isCut ? sorted.slice(0, FIRST_DEVICES) : sorted).map((session) => (
            <DeviceRow key={session.id} session={session} />
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 empty:hidden">
          {isCut && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsShowingAll(true)}
            >
              {devices.showAll(sorted.length)}
            </Button>
          )}
          {sorted.length > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                endOthersMutation.reset();
                setIsConfirming(true);
              }}
            >
              {devices.signOutOthers}
            </Button>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1">
        <h3 className="font-semibold">{devices.title}</h3>
        <p className="text-muted-foreground">{devices.text}</p>
      </div>
      {renderList()}
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={devices.confirmTitle}
        description={devices.confirmText}
        confirmLabel={devices.signOutOthers}
        destructive
        isPending={endOthersMutation.isPending}
        error={
          endOthersMutation.isError
            ? getApiErrorMessage(
                endOthersMutation.error,
                auth.tryLater,
                apiErrors
              )
            : undefined
        }
        onConfirm={() =>
          endOthersMutation.mutate(undefined, {
            onSuccess: () => setIsConfirming(false),
          })
        }
      />
    </div>
  );
}
