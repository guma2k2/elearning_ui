import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useEndDeviceMutation } from "@/hooks/useSessions";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Session } from "@/types/session";
import { parseUserAgent } from "@/utils/userAgent";

export function DeviceRow({ session }: { session: Session }) {
  const { devices } = useMessages();
  const { formatDateTime } = useDateFormat();
  const { mutate, isPending } = useEndDeviceMutation();
  const submitOnce = useSubmitOnce(isPending);

  const device = parseUserAgent(session.userAgent);
  const name = device
    ? devices.name(device.browser, device.system)
    : devices.unknown;

  return (
    <li className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{name}</p>
          {session.current && (
            <Badge variant="success">{devices.thisDevice}</Badge>
          )}
        </div>
        <p className="break-words text-muted-foreground">
          {devices.ipAddress(session.ipAddress)}
        </p>
        <p className="text-muted-foreground">
          {devices.signedInAt(formatDateTime(session.createdAt))}
        </p>
        <p className="text-muted-foreground">
          {devices.lastUsedAt(formatDateTime(session.lastSeenAt))}
        </p>
      </div>
      {!session.current && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          aria-label={devices.signOutDevice(name)}
          disabled={isPending}
          onClick={() => submitOnce(() => mutate(session.id))}
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {devices.signOut}
        </Button>
      )}
    </li>
  );
}
