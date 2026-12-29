import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { FormPasswordInput } from "@/components/FormPasswordInput";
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
import { useSaveBankAccountMutation } from "@/features/teach/api/earningsApi";
import { createBankAccountSchema } from "@/features/teach/schemas/bankAccountSchema";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { BankAccount } from "@/types/payout";

const NO_ACCOUNT: BankAccount = {
  bankName: "",
  accountNumber: "",
  accountName: "",
};

interface BankAccountDialogProps {
  account: BankAccount | null;
  onClose: () => void;
}

export function BankAccountDialog({
  account,
  onClose,
}: BankAccountDialogProps) {
  const messages = useMessages();
  const { apiErrors, common, settings } = messages;
  const texts = messages.earnings.account;
  const { mutate, isPending } = useSaveBankAccountMutation();
  const submitOnce = useSubmitOnce(isPending);

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createBankAccountSchema(messages)),
    defaultValues: { ...(account ?? NO_ACCOUNT), currentPassword: "" },
  });

  const showError = (error: Error) => {
    setValue("currentPassword", "");
    const code = getApiErrorCode(error);
    if (code === API_ERROR_CODES.CURRENT_PASSWORD_INCORRECT) {
      setError(
        "currentPassword",
        { message: settings.wrongPassword },
        { shouldFocus: true }
      );
      return;
    }
    setError("root", {
      message:
        code === API_ERROR_CODES.TOO_MANY_REQUESTS
          ? texts.tooManyTries
          : getApiErrorMessage(error, common.saveFailed, apiErrors),
    });
  };

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{account ? texts.changeLabel : texts.addTitle}</DialogTitle>
        <DialogDescription>{texts.text}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit((values) =>
          submitOnce(() =>
            mutate(values, {
              onSuccess: () => {
                toast.success(texts.saved);
                onClose();
              },
              onError: showError,
            })
          )
        )}
        noValidate
        className="text-sm"
      >
        <FieldGroup className="gap-5">
          <FormInput control={control} name="bankName" label={texts.bankName} />
          <FormInput
            control={control}
            name="accountNumber"
            label={texts.accountNumber}
            description={texts.numberHint}
            autoComplete="off"
          />
          <FormInput
            control={control}
            name="accountName"
            label={texts.accountName}
            description={texts.nameHint}
            autoComplete="off"
          />
          <FormPasswordInput
            control={control}
            name="currentPassword"
            label={texts.currentPassword}
            description={texts.passwordHint}
            autoComplete="current-password"
          />
          {errors.root?.message && (
            <Alert variant="destructive" title={errors.root.message} />
          )}
        </FieldGroup>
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
          <SubmitButton isPending={isPending}>{texts.save}</SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
