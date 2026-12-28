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
import { useUpdatePasswordMutation } from "@/features/auth/api/authApi";
import {
  createUpdatePasswordSchema,
  type UpdatePasswordFormValues,
} from "@/features/auth/schemas/authSchemas";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";
import { describePasswordPolicy } from "@/utils/passwordPolicy";

interface UpdatePasswordFormProps {
  resetToken: string;
}

export function UpdatePasswordForm({
  resetToken,
}: UpdatePasswordFormProps) {
  const router = useRouter();
  const updateMutation = useUpdatePasswordMutation();
  const { data: passwordPolicy } = usePasswordPolicyQuery();

  const { control, handleSubmit, reset } = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(createUpdatePasswordSchema(passwordPolicy)),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = (values: UpdatePasswordFormValues) => {
    if (!resetToken) {
      toast.error("Missing reset token. Please request a new reset email.");
      return;
    }

    updateMutation.mutate(
      // The API expects the reset token in the "email" field.
      { email: resetToken, password: values.password },
      {
        onSuccess: () => {
          toast.success("Password updated successfully.");
          reset();
          router.push(ROUTES.LOGIN);
        },
        onError: (error) => {
          toast.error(getApiErrorMessage(error, "Unable to update password."));
        },
      }
    );
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <CardTitle>Set a new password</CardTitle>
        <CardDescription>
          Choose a strong password for your account.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="password"
              label="New password"
              description={describePasswordPolicy(passwordPolicy)}
              type="password"
              autoComplete="new-password"
            />

            <FormInput
              control={control}
              name="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Update password
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <Link
          href={ROUTES.LOGIN}
          className="font-medium text-primary hover:underline"
        >
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
