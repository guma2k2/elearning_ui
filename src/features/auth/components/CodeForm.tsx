import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { FormBase } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { FieldError, FieldGroup } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import {
  isHiddenAccountError,
  useSendCodeMutation,
  useVerifyCodeMutation,
} from "@/features/auth/api/authApi";
import { SubmitButton } from "@/features/auth/components/SubmitButton";
import {
  CODE_LENGTH,
  codeSchema,
  type CodeFormValues,
} from "@/features/auth/schemas/authSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { useCodeSentStore } from "@/store/codeSentStore";
import { getApiErrorMessage } from "@/types/api";
import type { VerifyType } from "@/types/auth";
import { formatDuration } from "@/utils/format";

const CODE_LIFETIME_MS = 15 * 60 * 1000;

function CodeCountdown({ sentAt }: { sentAt: number }) {
  const { auth } = useMessages();
  const [now, setNow] = useState(sentAt);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const firstId = window.setTimeout(update);
    const timerId = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(firstId);
      window.clearInterval(timerId);
    };
  }, []);

  const secondsLeft = Math.ceil((sentAt + CODE_LIFETIME_MS - now) / 1000);
  return secondsLeft > 0
    ? auth.codeWorksFor(formatDuration(secondsLeft))
    : auth.codeExpired;
}

interface CodeFormProps {
  email: string;
  type: VerifyType;
  submitLabel: string;
  /** For "forgot", the token allows a new password. */
  onVerified: (token: string) => void;
}

export function CodeForm({
  email,
  type,
  submitLabel,
  onVerified,
}: CodeFormProps) {
  const { apiErrors, auth } = useMessages();
  const verifyMutation = useVerifyCodeMutation();
  const sendCodeMutation = useSendCodeMutation(type);
  const codeSent = useCodeSentStore((state) => state.codeSent);

  const { control, handleSubmit, setError, clearErrors, resetField } =
    useForm<CodeFormValues>({
      resolver: zodResolver(codeSchema),
      reValidateMode: "onSubmit",
      defaultValues: { code: "" },
    });
  const code = useWatch({ control, name: "code" });

  const onSubmit = (values: CodeFormValues) => {
    verifyMutation.mutate(
      { verificationCode: values.code, email, type },
      {
        onSuccess: onVerified,
        onError: (error) => {
          const isHidden = type === "forgot" && isHiddenAccountError(error);
          setError(
            "code",
            {
              message: isHidden
                ? apiErrors.invalid_code
                : getApiErrorMessage(error, auth.codeFailed, apiErrors),
            },
            { shouldFocus: true }
          );
        },
      }
    );
  };

  const handleSendCode = () => {
    sendCodeMutation.mutate(email, { onSuccess: () => resetField("code") });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-5">
        <FormBase control={control} name="code" label={auth.code}>
          {(field) => (
            <Input
              {...field}
              onChange={(event) => {
                clearErrors("code");
                field.onChange(
                  event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH)
                );
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
            />
          )}
        </FormBase>

        <div className="space-y-2">
          <p className="tabular-nums text-muted-foreground">
            {codeSent?.email === email ? (
              <CodeCountdown key={codeSent.at} sentAt={codeSent.at} />
            ) : (
              auth.codeWorksFifteenMinutes
            )}{" "}
            <Button
              type="button"
              variant="link"
              className="h-auto p-0"
              onClick={handleSendCode}
              disabled={sendCodeMutation.isPending}
            >
              {auth.sendNewCode}
            </Button>
          </p>
          {sendCodeMutation.isSuccess && (
            <p
              role="status"
              className="flex gap-2 text-success-subtle-foreground"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {auth.newCodeSent}
            </p>
          )}
          {sendCodeMutation.isError && (
            <FieldError>
              {getApiErrorMessage(
                sendCodeMutation.error,
                auth.tryLater,
                apiErrors
              )}
            </FieldError>
          )}
        </div>

        <SubmitButton
          isPending={verifyMutation.isPending}
          disabled={code.length < CODE_LENGTH}
        >
          {submitLabel}
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}
