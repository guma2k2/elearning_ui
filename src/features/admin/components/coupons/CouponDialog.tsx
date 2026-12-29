import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveCouponMutation } from "@/features/admin/api/couponsApi";
import { PeriodFields } from "@/features/admin/components/sales/PeriodFields";
import {
  createCouponSchema,
  type CouponFormValues,
} from "@/features/admin/schemas/salesSchemas";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCoupon } from "@/types/admin";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { toDateTimeLocal } from "@/utils/format";
import { getResolvedBrowserTimeZone } from "@/utils/timeZone";

interface CouponDialogProps {
  /** Without one, the dialog creates a new coupon. */
  coupon?: AdminCoupon;
  onClose: () => void;
}

export function CouponDialog({ coupon, onClose }: CouponDialogProps) {
  const messages = useMessages();
  const { admin, apiErrors, common, settings } = messages;
  const texts = admin.coupons;
  const { timeZone = getResolvedBrowserTimeZone() } = useDateFormat();
  const { mutate, error, isPending } = useSaveCouponMutation(coupon?.id);
  const submitOnce = useSubmitOnce(isPending);

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(createCouponSchema(messages)),
    defaultValues: coupon
      ? {
          code: coupon.code,
          discountPercent: String(coupon.discountPercent),
          maxUses: String(coupon.maxUses ?? ""),
          startTime: toDateTimeLocal(coupon.startTime, timeZone),
          endTime: toDateTimeLocal(coupon.endTime, timeZone),
        }
      : {
          code: "",
          discountPercent: "",
          maxUses: "",
          startTime: "",
          endTime: "",
        },
  });
  const { control, handleSubmit, setError } = form;

  const isCodeTaken = (reason: unknown) =>
    getApiErrorCode(reason) === API_ERROR_CODES.COUPON_CODE_DUPLICATED;

  const onSubmit = (values: CouponFormValues) =>
    submitOnce(() =>
      mutate(
        {
          ...values,
          discountPercent: Number(values.discountPercent),
          maxUses: values.maxUses ? Number(values.maxUses) : null,
          timezone: timeZone,
        },
        {
          onSuccess: () => {
            toast.success((coupon ? texts.saved : texts.created)(values.code));
            onClose();
          },
          onError: (reason) => {
            if (isCodeTaken(reason)) {
              setError(
                "code",
                { message: texts.codeTaken },
                { shouldFocus: true }
              );
            }
          },
        }
      )
    );

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>
          {coupon ? texts.editTitle(coupon.code) : texts.new}
        </DialogTitle>
        <DialogDescription>{texts.formText}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 text-sm"
      >
        <FieldGroup className="gap-5">
          <FormInput
            control={control}
            name="code"
            label={texts.code}
            description={texts.codeHint}
            maxLength={50}
            autoComplete="off"
          />
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormInput
              control={control}
              name="discountPercent"
              label={admin.sales.percent}
              description={admin.sales.percentHint}
              inputMode="numeric"
              autoComplete="off"
            />
            <FormInput
              control={control}
              name="maxUses"
              label={texts.limit}
              description={
                coupon ? texts.usedSoFar(coupon.usedCount) : texts.limitHint
              }
              placeholder={texts.noLimit}
              inputMode="numeric"
              maxLength={9}
              autoComplete="off"
            />
          </div>
          <FormProvider {...form}>
            <PeriodFields timeZone={timeZone} />
          </FormProvider>
        </FieldGroup>

        {error && !isCodeTaken(error) && (
          <Alert
            variant="destructive"
            title={getApiErrorMessage(error, common.saveFailed, apiErrors)}
          />
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={close}
            disabled={isPending}
          >
            {common.cancel}
          </Button>
          <SubmitButton isPending={isPending}>
            {coupon ? settings.saveChanges : texts.create}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
