"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormTextarea } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  reasonSchema,
  type ReasonFormValues,
} from "@/features/admin/schemas/adminSchemas";

interface ReasonDialogProps {
  title: string;
  /** Says who will see the reason. */
  description: string;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}

export function ReasonDialog({
  title,
  description,
  submitLabel,
  isPending,
  onSubmit,
  onClose,
}: ReasonDialogProps) {
  const { control, handleSubmit } = useForm<ReasonFormValues>({
    resolver: zodResolver(reasonSchema),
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
          label="Reason"
          description={description}
          rows={3}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Back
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
