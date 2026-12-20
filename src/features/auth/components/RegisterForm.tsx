"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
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
import { useRegisterMutation } from "@/features/auth/api/authApi";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/authSchemas";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();

  const { control, handleSubmit, reset } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Please check your email to complete registration.");
        reset();
        router.push(`/verify/${encodeURIComponent(values.email)}/register`);
      },
      onError: (error) => {
        toast.error(getApiErrorMessage(error, "Unable to create account."));
        // The backend returns 400 when an account already exists awaiting email verification.
        if (axios.isAxiosError(error) && error.response?.status === 400) {
          reset();
          router.push(`/verify/${encodeURIComponent(values.email)}/register`);
        }
      },
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Sign up and start learning today.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                control={control}
                name="firstName"
                label="First name"
                autoComplete="given-name"
              />
              <FormInput
                control={control}
                name="lastName"
                label="Last name"
                autoComplete="family-name"
              />
            </div>

            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
            />

            <FormInput
              control={control}
              name="password"
              label="Password"
              type="password"
              autoComplete="new-password"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Sign up
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="ml-1 font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
