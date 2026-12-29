import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormCodeInput } from "@/components/FormCodeInput";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { TwoStepKey } from "@/components/settings/TwoStepKey";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import {
  useConfirmTwoStepMutation,
  useTwoStepErrorText,
} from "@/hooks/useTwoStep";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { TwoStepSetup } from "@/types/twoStep";
import { CODE_LENGTH } from "@/utils/constants";
import {
  twoStepCodeSchema,
  type TwoStepCodeFormValues,
} from "@/utils/settingsSchemas";

interface TwoStepCodeFormProps {
  setup: TwoStepSetup;
  onTurnedOn: () => void;
  onExpired: () => void;
  onAlreadyOn: () => void;
  onCancel: () => void;
}

export function TwoStepCodeForm({
  setup,
  onTurnedOn,
  onExpired,
  onAlreadyOn,
  onCancel,
}: TwoStepCodeFormProps) {
  const { auth, settings, twoStep } = useMessages();
  const { mutate, isPending } = useConfirmTwoStepMutation();
  const submitOnce = useSubmitOnce(isPending);
  const getErrorText = useTwoStepErrorText();

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    resetField,
    formState: { errors },
  } = useForm<TwoStepCodeFormValues>({
    resolver: zodResolver(twoStepCodeSchema),
    reValidateMode: "onSubmit",
    defaultValues: { setupCode: "" },
  });
  const code = useWatch({ control, name: "setupCode" });

  const showError = (error: Error) => {
    const errorCode = getApiErrorCode(error);
    if (errorCode === API_ERROR_CODES.MFA_NOT_ENABLED) {
      onExpired();
      return;
    }
    if (errorCode === API_ERROR_CODES.MFA_ALREADY_ENABLED) {
      onAlreadyOn();
      return;
    }
    resetField("setupCode");
    if (errorCode === API_ERROR_CODES.INVALID_CODE) {
      setError(
        "setupCode",
        { message: auth.appCodeWrong },
        { shouldFocus: true }
      );
    } else {
      setError("root", { message: getErrorText(error) });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(({ setupCode }) =>
        submitOnce(() =>
          mutate(setupCode, { onSuccess: onTurnedOn, onError: showError })
        )
      )}
      noValidate
    >
      <FieldGroup className="gap-5">
        <TwoStepKey setup={setup} />
        <FormCodeInput
          control={control}
          name="setupCode"
          label={twoStep.codeFromApp}
          onChange={() => clearErrors()}
        />
        <SettingsFooter
          submitLabel={twoStep.turnOn}
          isPending={isPending}
          disabled={code.length < CODE_LENGTH}
          error={errors.root?.message}
        >
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isPending}
          >
            {settings.cancel}
          </Button>
        </SettingsFooter>
      </FieldGroup>
    </form>
  );
}
