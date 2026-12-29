import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useCouponActionMutation,
  type CouponAction,
} from "@/features/admin/api/couponsApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCoupon } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

interface CouponActionDialogProps {
  coupon: AdminCoupon;
  action: CouponAction;
  onClose: () => void;
}

export function CouponActionDialog({
  coupon,
  action,
  onClose,
}: CouponActionDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useCouponActionMutation(coupon, action);
  const texts = admin.coupons.actions[action];

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title(coupon.code)}
      description={texts.text}
      confirmLabel={texts.confirm}
      destructive
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, teach.tryLater, apiErrors) : undefined
      }
      onConfirm={() =>
        mutate(undefined, {
          onSuccess: () => {
            toast.success(texts.done(coupon.code));
            onClose();
          },
        })
      }
    />
  );
}
