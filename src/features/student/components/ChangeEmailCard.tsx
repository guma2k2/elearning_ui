"use client";

import { useState } from "react";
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
import {
  useChangeEmailMutation,
  useRequestEmailChangeMutation,
} from "@/features/student/api/studentApi";
import {
  createEmailChangeRequestSchema,
  emailCodesSchema,
  type EmailChangeRequestFormValues,
  type EmailCodesFormValues,
} from "@/features/student/schemas/studentSchemas";

interface ChangeEmailCardProps {
  currentEmail: string;
}

export function ChangeEmailCard({ currentEmail }: ChangeEmailCardProps) {
  const [requestedEmail, setRequestedEmail] = useState<string | null>(null);
  const requestMutation = useRequestEmailChangeMutation();
  const changeMutation = useChangeEmailMutation();

  const requestForm = useForm<EmailChangeRequestFormValues>({
    resolver: zodResolver(createEmailChangeRequestSchema(currentEmail)),
    defaultValues: { newEmail: "" },
  });
  const codesForm = useForm<EmailCodesFormValues>({
    resolver: zodResolver(emailCodesSchema),
    defaultValues: { currentEmailCode: "", newEmailCode: "" },
  });

  const onRequest = ({ newEmail }: EmailChangeRequestFormValues) => {
    requestMutation.mutate(newEmail, {
      onSuccess: () => {
        codesForm.reset();
        setRequestedEmail(newEmail);
      },
    });
  };

  const onConfirm = (values: EmailCodesFormValues) => {
    changeMutation.mutate(values, {
      onSuccess: () => {
        requestForm.reset();
        setRequestedEmail(null);
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Email</CardTitle>
        <CardDescription>
          Your current email is{" "}
          <span className="font-medium text-foreground">{currentEmail}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {requestedEmail === null ? (
          <form onSubmit={requestForm.handleSubmit(onRequest)} noValidate>
            <FieldGroup className="gap-4">
              <FormInput
                control={requestForm.control}
                name="newEmail"
                label="New email"
                type="email"
                autoComplete="email"
              />
              <div>
                <Button type="submit" disabled={requestMutation.isPending}>
                  {requestMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Send codes
                </Button>
              </div>
            </FieldGroup>
          </form>
        ) : (
          <form onSubmit={codesForm.handleSubmit(onConfirm)} noValidate>
            <FieldGroup className="gap-4">
              <p className="text-sm text-muted-foreground">
                Enter both codes within 15 minutes.
              </p>
              <FormInput
                control={codesForm.control}
                name="currentEmailCode"
                label={`Code sent to ${currentEmail}`}
                inputMode="numeric"
                autoComplete="one-time-code"
              />
              <FormInput
                control={codesForm.control}
                name="newEmailCode"
                label={`Code sent to ${requestedEmail}`}
                inputMode="numeric"
                autoComplete="one-time-code"
              />
              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={changeMutation.isPending}>
                  {changeMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Change email
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={changeMutation.isPending}
                  onClick={() => setRequestedEmail(null)}
                >
                  Back
                </Button>
              </div>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
