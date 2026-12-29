import { useRouter } from "next/navigation";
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
import { useSavePromotionMutation } from "@/features/admin/api/promotionsApi";
import { PeriodFields } from "@/features/admin/components/sales/PeriodFields";
import {
  createPromotionSchema,
  type PromotionFormValues,
} from "@/features/admin/schemas/salesSchemas";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Promotion } from "@/types/admin";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { adminPromotionAssignRoute } from "@/utils/constants";
import { toDateTimeLocal } from "@/utils/format";
import { getResolvedBrowserTimeZone } from "@/utils/timeZone";

interface PromotionDialogProps {
  /** Without one, the dialog creates a new promotion. */
  promotion?: Promotion;
  onClose: () => void;
}

export function PromotionDialog({ promotion, onClose }: PromotionDialogProps) {
  const router = useRouter();
  const messages = useMessages();
  const { admin, apiErrors, common, settings } = messages;
  const texts = admin.promotions;
  const { timeZone = getResolvedBrowserTimeZone() } = useDateFormat();
  const { mutate, error, isPending } = useSavePromotionMutation(promotion?.id);
  const submitOnce = useSubmitOnce(isPending);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(createPromotionSchema(messages)),
    defaultValues: promotion
      ? {
          name: promotion.name,
          discountPercent: String(promotion.discountPercent),
          startTime: toDateTimeLocal(promotion.startTime, timeZone),
          endTime: toDateTimeLocal(promotion.endTime, timeZone),
        }
      : { name: "", discountPercent: "", startTime: "", endTime: "" },
  });
  const { control, handleSubmit } = form;

  const onSubmit = (values: PromotionFormValues) =>
    submitOnce(() =>
      mutate(
        {
          ...values,
          discountPercent: Number(values.discountPercent),
          timezone: timeZone,
        },
        {
          onSuccess: ({ id }) => {
            toast.success(promotion ? texts.saved : texts.created);
            onClose();
            if (!promotion) router.push(adminPromotionAssignRoute(id));
          },
        }
      )
    );

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{promotion ? texts.editTitle : texts.new}</DialogTitle>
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
            name="name"
            label={texts.name}
            maxLength={255}
            autoComplete="off"
          />
          <FormInput
            control={control}
            name="discountPercent"
            label={admin.sales.percent}
            description={admin.sales.percentHint}
            inputMode="numeric"
            autoComplete="off"
          />
          <FormProvider {...form}>
            <PeriodFields timeZone={timeZone} />
          </FormProvider>
        </FieldGroup>

        {error && (
          <Alert
            variant="destructive"
            title={
              getApiErrorCode(error) === API_ERROR_CODES.PROMOTION_CONFLICT
                ? texts.datesOverlap
                : getApiErrorMessage(error, common.saveFailed, apiErrors)
            }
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
            {promotion ? settings.saveChanges : texts.create}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
