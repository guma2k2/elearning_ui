"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
import { useChangeOwnEmailMutation } from "@/features/admin/api/adminApi";
import {
  createOwnEmailSchema,
  type OwnEmailFormValues,
} from "@/features/admin/schemas/adminSchemas";

interface ChangeOwnEmailCardProps {
  currentEmail: string;
}

export function ChangeOwnEmailCard({ currentEmail }: ChangeOwnEmailCardProps) {
  const changeMutation = useChangeOwnEmailMutation();
  const { control, handleSubmit } = useForm<OwnEmailFormValues>({
    resolver: zodResolver(createOwnEmailSchema(currentEmail)),
    defaultValues: { password: "", newEmail: "" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Email</CardTitle>
        <CardDescription>
          Your current email is{" "}
          <span className="font-medium text-foreground">{currentEmail}</span>.
          Changing it signs you out on all devices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(({ password, newEmail }) =>
            changeMutation.mutate({ currentPassword: password, newEmail })
          )}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="newEmail"
              label="New email"
              type="email"
              autoComplete="email"
            />
            <FormInput
              control={control}
              name="password"
              label="Current password"
              type="password"
              autoComplete="current-password"
            />
            <div>
              <Button type="submit" disabled={changeMutation.isPending}>
                {changeMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Change email
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
