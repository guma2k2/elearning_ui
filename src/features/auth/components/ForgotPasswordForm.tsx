"use client";

import Link from "next/link";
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { useForgotPasswordMutation } from "@/features/auth/api/authApi";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas/authSchemas";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";

export function ForgotPasswordForm() {
  const router = useRouter();
  const forgotMutation = useForgotPasswordMutation();

  const { control, handleSubmit } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    forgotMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Please check your email to reset your password.");
        router.push(`/verify/${encodeURIComponent(values.email)}/forgot`);
      },
      onError: (error) => {
        toast.error(getApiErrorMessage(error, "Unable to send reset code."));
      },
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <CardTitle>Forgot password</CardTitle>
        <CardDescription>
          Enter your email address to receive a verification code.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={forgotMutation.isPending}
            >
              {forgotMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Send verification code
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="ml-1 font-medium text-primary hover:underline"
        >
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
