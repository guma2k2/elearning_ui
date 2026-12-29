"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormTextarea } from "@/components/Form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/en";

const MAX_REASON_LENGTH = 255;

function createReasonSchema({ reason }: Messages) {
  return z.object({
    reason: z.string().trim().min(1, reason.required).max(MAX_REASON_LENGTH),
  });
}

type ReasonFormValues = z.infer<ReturnType<typeof createReasonSchema>>;

interface ReasonDialogProps {
  title: string;
  /** Says who will see the reason. */
  description: string;
  submitLabel: string;
  isPending: boolean;
  /** Why it did not work. The dialog stays open to show it. */
  error?: string;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}

export function ReasonDialog({
  title,
  description,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onClose,
}: ReasonDialogProps) {
  const messages = useMessages();
  const { control, handleSubmit } = useForm<ReasonFormValues>({
    resolver: zodResolver(createReasonSchema(messages)),
    defaultValues: { reason: "" },
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(({ reason }) => onSubmit(reason))}
        noValidate
      >
        <FormTextarea
          control={control}
          name="reason"
          label={messages.reason.label}
          description={description}
          rows={3}
          maxLength={MAX_REASON_LENGTH}
        />
        {error && (
          <Alert variant="destructive" title={error} className="mt-4" />
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {messages.reason.back}
          </Button>
          <Button type="submit" variant="destructive" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
