"use client";

import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
import { useLoginMutation } from "@/features/auth/api/authApi";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/authSchemas";
import { publicEnv } from "@/lib/env";
import { ROUTES } from "@/utils/constants";

interface LoginFormProps {
  redirectTo?: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const loginMutation = useLoginMutation(redirectTo);

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  const handleGoogleLogin = () => {
    const targetUrl =
      `${publicEnv.NEXT_PUBLIC_GOOGLE_AUTH_URI}` +
      `?redirect_uri=${encodeURIComponent(publicEnv.NEXT_PUBLIC_GOOGLE_REDIRECT_URI)}` +
      `&response_type=code` +
      `&client_id=${encodeURIComponent(publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID)}` +
      `&scope=openid%20email%20profile`;
    window.location.href = targetUrl;
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Enter your email and password to continue learning.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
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

            <FormInput
              control={control}
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              labelAction={
                <Link
                  href={ROUTES.FORGOT_PASSWORD}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              }
            />

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Sign in
            </Button>
          </FieldGroup>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGoogleLogin}
          disabled={!publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
        >
          <Image
            src="/images/search.png"
            alt="Google"
            width={16}
            height={16}
          />
          Google
        </Button>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={ROUTES.REGISTER}
          className="ml-1 font-medium text-primary hover:underline"
        >
          Sign up
        </Link>
      </CardFooter>
    </Card>
  );
}
