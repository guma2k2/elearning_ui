"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import {
  useResendCodeMutation,
  useVerifyEmailMutation,
} from "@/features/auth/api/authApi";
import {
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "@/features/auth/schemas/authSchemas";
import { getApiErrorMessage } from "@/types/api";
import type { VerifyType } from "@/types/auth";
import { ROUTES } from "@/utils/constants";

const INITIAL_COUNTDOWN_SECONDS = 900;

interface VerifyEmailFormProps {
  email: string;
  type: VerifyType;
}

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function VerifyEmailForm({ email, type }: VerifyEmailFormProps) {
  const router = useRouter();
  const verifyMutation = useVerifyEmailMutation();
  const resendMutation = useResendCodeMutation();
  const [timeLeft, setTimeLeft] = useState(INITIAL_COUNTDOWN_SECONDS);
  const isExpired = timeLeft <= 0;

  const { control, handleSubmit } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { verificationCode: "" },
  });

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [timeLeft]);

  const onSubmit = (values: VerifyEmailFormValues) => {
    verifyMutation.mutate(
      {
        verificationCode: values.verificationCode,
        email,
        type,
      },
      {
        onSuccess: (encryptedEmail) => {
          toast.success("Email verified successfully.");
          if (type === "register") {
            router.push(ROUTES.LOGIN);
            return;
          }
          router.push(
            `${ROUTES.PASSWORD_CONFIRM}?email=${encodeURIComponent(encryptedEmail)}`
          );
        },
        onError: (error) => {
          toast.error(getApiErrorMessage(error, "Verification failed."));
        },
      }
    );
  };

  const handleResend = () => {
    resendMutation.mutate(email, {
      onSuccess: () => {
        setTimeLeft(INITIAL_COUNTDOWN_SECONDS);
        toast.success("A new verification code has been sent to your email.");
      },
      onError: (error) => {
        toast.error(getApiErrorMessage(error, "Unable to resend code."));
      },
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the verification code sent to{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="mx-auto flex h-20 w-44 items-center justify-center rounded-lg border bg-muted/50">
          <span className="font-mono text-3xl font-bold tracking-wider">
            {formatCountdown(timeLeft)}
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="verificationCode"
              label="Verification code"
              placeholder="Enter verification code"
            />

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1"
                disabled={isExpired || verifyMutation.isPending}
              >
                {verifyMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Verify
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleResend}
                disabled={resendMutation.isPending}
              >
                {resendMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Resend code
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
