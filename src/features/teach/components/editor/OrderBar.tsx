import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  OrderPartlySavedError,
  useSaveOrderMutation,
} from "@/features/teach/api/curriculumApi";
import type { ContentOrder } from "@/features/teach/contentOrder";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface OrderBarProps {
  courseId: number;
  order: ContentOrder;
  isLocked: boolean;
  onDone: () => void;
}

export function OrderBar({ courseId, order, isLocked, onDone }: OrderBarProps) {
  const { apiErrors, editor } = useMessages();
  const { mutate, isPending } = useSaveOrderMutation(courseId);
  const submitOnce = useSubmitOnce(isPending);

  const save = () =>
    submitOnce(() =>
      mutate(order, {
        onSuccess: () => {
          toast.success(editor.orderSaved);
          onDone();
        },
        onError: (error) =>
          toast.error(
            error instanceof OrderPartlySavedError
              ? editor.orderPartlySaved
              : getApiErrorMessage(error, editor.orderFailed, apiErrors)
          ),
      })
    );

  return (
    <div className="sticky top-16 z-2 flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-warning-subtle px-4 py-3 text-warning-subtle-foreground lg:top-0 lg:pl-8">
      <p role="status" className="flex-[1_1_160px] font-medium">
        {editor.orderNotSaved}
      </p>
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={isLocked} onClick={save}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {editor.saveOrder}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          {editor.discard}
        </Button>
      </div>
    </div>
  );
}
