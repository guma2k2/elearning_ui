import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormCodeInput } from "@/components/FormCodeInput";
import { FormPasswordInput } from "@/components/FormPasswordInput";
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
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import {
  useTurnOffTwoStepMutation,
  useTwoStepErrorText,
} from "@/hooks/useTwoStep";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { CODE_LENGTH } from "@/utils/constants";
import {
  createTurnOffTwoStepSchema,
  type TurnOffTwoStepFormValues,
} from "@/utils/settingsSchemas";

interface TurnOffTwoStepDialogProps {
  onTurnedOff: () => void;
  onAlreadyOff: () => void;
  onClose: () => void;
}

export function TurnOffTwoStepDialog({
  onTurnedOff,
  onAlreadyOff,
  onClose,
}: TurnOffTwoStepDialogProps) {
  const messages = useMessages();
  const { auth, settings, twoStep } = messages;
  const { mutate, isPending } = useTurnOffTwoStepMutation();
  const submitOnce = useSubmitOnce(isPending);
  const getErrorText = useTwoStepErrorText();

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    resetField,
    formState: { errors },
  } = useForm<TurnOffTwoStepFormValues>({
    resolver: zodResolver(createTurnOffTwoStepSchema(messages)),
    reValidateMode: "onSubmit",
    defaultValues: { turnOffPassword: "", turnOffCode: "" },
  });
  const code = useWatch({ control, name: "turnOffCode" });

  const showError = (error: Error) => {
    const errorCode = getApiErrorCode(error);
    if (errorCode === API_ERROR_CODES.MFA_NOT_ENABLED) {
      onAlreadyOff();
      return;
    }
    if (errorCode === API_ERROR_CODES.CURRENT_PASSWORD_INCORRECT) {
      setError(
        "turnOffPassword",
        { message: settings.wrongPassword },
        { shouldFocus: true }
      );
      return;
    }
    resetField("turnOffCode");
    if (errorCode === API_ERROR_CODES.INVALID_CODE) {
      setError(
        "turnOffCode",
        { message: auth.appCodeWrong },
        { shouldFocus: true }
      );
    } else {
      setError("root", { message: getErrorText(error) });
    }
  };

  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{twoStep.turnOffTitle}</DialogTitle>
        <DialogDescription>{twoStep.turnOffText}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(({ turnOffPassword, turnOffCode }) =>
          submitOnce(() =>
            mutate(
              { currentPassword: turnOffPassword, code: turnOffCode },
              { onSuccess: onTurnedOff, onError: showError }
            )
          )
        )}
        noValidate
      >
        <FieldGroup className="gap-5">
          <FormPasswordInput
            control={control}
            name="turnOffPassword"
            label={settings.currentPassword}
            autoComplete="current-password"
          />
          <FormCodeInput
            control={control}
            name="turnOffCode"
            label={twoStep.codeFromApp}
            onChange={() => clearErrors("turnOffCode")}
          />
          {errors.root?.message && (
            <Alert variant="destructive" title={errors.root.message} />
          )}
        </FieldGroup>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={isPending}
          >
            {settings.cancel}
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isPending || code.length < CODE_LENGTH}
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {twoStep.turnOff}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
