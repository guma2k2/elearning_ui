import type { FormEventHandler, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface DecisionDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  isPending: boolean;
  error: Error | null;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  /** Replaces "Cancel" in a second step. */
  onBack?: () => void;
  children: ReactNode;
}

/** A decision about money. It can't be undone, and the dialog says so. */
export function DecisionDialog({
  title,
  description,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onClose,
  onBack,
  children,
}: DecisionDialogProps) {
  const { admin, apiErrors, common, teach } = useMessages();

  const close = () => {
    if (!isPending) onClose();
  };

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="break-words">
          {description}
        </DialogDescription>
      </DialogHeader>
      <form
        noValidate
        onSubmit={onSubmit}
        className="flex flex-col gap-4 text-sm"
      >
        {children}
        <p className="text-xs text-muted-foreground">{admin.payments.final}</p>
        {error && (
          <Alert
            variant="destructive"
            title={getApiErrorMessage(error, teach.tryLater, apiErrors)}
          />
        )}
        <DialogFooter className="mt-0">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onBack ?? onClose}
          >
            {onBack ? admin.payments.transfers.back : common.cancel}
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

export function DecisionHint({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-muted p-3">{children}</p>;
}
