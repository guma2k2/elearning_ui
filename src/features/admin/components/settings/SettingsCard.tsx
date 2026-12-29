import type { ReactNode } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

interface SettingsCardProps {
  title: string;
  text: string;
  /** Next to the title, for example a switch. */
  action?: ReactNode;
  children: ReactNode;
}

export function SettingsCard({
  title,
  text,
  action,
  children,
}: SettingsCardProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="max-w-[65ch] text-muted-foreground">{text}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

interface SettingsCardWithoutDataProps {
  title: string;
  text: string;
  isError: boolean;
  onRetry: () => unknown;
}

/** Without a form, so that nobody saves values that were not loaded. */
export function SettingsCardWithoutData({
  title,
  text,
  isError,
  onRetry,
}: SettingsCardWithoutDataProps) {
  const { admin, common } = useMessages();

  return (
    <SettingsCard title={title} text={text}>
      {isError ? (
        <LoadErrorAlert title={admin.settings.loadFailed} onRetry={onRetry} />
      ) : (
        <div aria-busy="true" aria-label={common.loading} className="space-y-4">
          <Skeleton className="h-11 w-48" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-11 w-36" />
        </div>
      )}
    </SettingsCard>
  );
}

/** Compares what is typed with the saved numbers and switches. "08" is the same as 8. */
export function hasChanges<TName extends string>(
  values: Record<TName, string | boolean>,
  saved: Record<TName, number | boolean>
): boolean {
  return (Object.keys(saved) as TName[]).some(
    (name) => Number(values[name]) !== Number(saved[name])
  );
}

/** Says in one sentence what the values of a card mean. */
export function SettingsEffect({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1 rounded-lg bg-muted px-4 py-3.5">
      <p className="font-semibold">{title}</p>
      <p aria-live="polite" className="max-w-[80ch] text-muted-foreground">
        {children}
      </p>
    </div>
  );
}
