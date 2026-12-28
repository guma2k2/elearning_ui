"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { z } from "zod";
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
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import type { ChangePasswordRequest } from "@/types/auth";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import {
  createPasswordSchema,
  describePasswordPolicy,
} from "@/utils/passwordPolicy";

function createChangePasswordSchema(policy: PasswordPolicy | undefined) {
  return z
    .object({
      currentPassword: z.string().min(1, "Current password is required."),
      newPassword: createPasswordSchema(policy),
      confirmPassword: z.string().min(1, "Please confirm your password."),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    });
}

type ChangePasswordFormValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;

interface ChangePasswordCardProps {
  mutation: UseMutationResult<unknown, Error, ChangePasswordRequest>;
}

export function ChangePasswordCard({ mutation }: ChangePasswordCardProps) {
  const { data: passwordPolicy } = usePasswordPolicyQuery();
  const { control, handleSubmit, reset } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(createChangePasswordSchema(passwordPolicy)),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = ({
    currentPassword,
    newPassword,
  }: ChangePasswordFormValues) => {
    mutation.mutate(
      { currentPassword, newPassword },
      { onSuccess: () => reset() }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Password</CardTitle>
        <CardDescription>
          Changing it signs you out on your other devices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="currentPassword"
              label="Current password"
              type="password"
              autoComplete="current-password"
            />
            <FormInput
              control={control}
              name="newPassword"
              label="New password"
              description={describePasswordPolicy(passwordPolicy)}
              type="password"
              autoComplete="new-password"
            />
            <FormInput
              control={control}
              name="confirmPassword"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
            />
            <div>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Change password
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
