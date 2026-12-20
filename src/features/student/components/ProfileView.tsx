"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, User } from "lucide-react";
import { FormInput, FormSelect } from "@/components/Form";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import type { SelectOption } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useUpdateProfileMutation } from "@/features/student/api/studentApi";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/student/schemas/studentSchemas";
import { useAuthStore } from "@/store/authStore";
import { GENDERS } from "@/utils/constants";

const DAY_OPTIONS: readonly SelectOption[] = Array.from(
  { length: 31 },
  (_, i) => {
    const val = String(i + 1).padStart(2, "0");
    return { label: val, value: val };
  }
);

const MONTH_OPTIONS: readonly SelectOption[] = Array.from(
  { length: 12 },
  (_, i) => {
    const val = String(i + 1).padStart(2, "0");
    return { label: `Month ${i + 1}`, value: val };
  }
);

function parseDateParts(dateOfBirth: string): {
  year: number;
  month: string;
  day: string;
} {
  const parts = dateOfBirth.split("-");
  if (parts.length === 3) {
    const yearNum = Number(parts[0]);
    return {
      year: Number.isFinite(yearNum) && yearNum > 1900 ? yearNum : 2000,
      month: parts[1].padStart(2, "0"),
      day: parts[2].padStart(2, "0"),
    };
  }
  return { year: 2000, month: "01", day: "01" };
}

export function ProfileView() {
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const updateMutation = useUpdateProfileMutation();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const dateParts = user
    ? parseDateParts(user.dateOfBirth)
    : { year: 2000, month: "01", day: "01" };

  const { control, handleSubmit } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: user
      ? {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          gender: user.gender === "FEMALE" ? "FEMALE" : "MALE",
          day: dateParts.day,
          month: dateParts.month,
          year: dateParts.year,
          password: "",
        }
      : {
          firstName: "",
          lastName: "",
          email: "",
          gender: "MALE",
          day: "01",
          month: "01",
          year: 2000,
          password: "",
        },
  });

  if (!isHydrated || !user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-56" />
        <FormCardSkeleton fields={5} showAvatar />
      </div>
    );
  }

  const displayedAvatar = previewUrl || user.photoURL || user.photo || "";

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = (values: ProfileFormValues) => {
    updateMutation.mutate({
      avatarFile,
      payload: {
        id: user.id,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        gender: values.gender,
        day: Number(values.day),
        month: Number(values.month),
        year: values.year,
        password: values.password,
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Profile & Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Update your personal details and profile photo.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Personal Information</CardTitle>
          <CardDescription>
            Changes are saved to your account and synced with your session.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-5 border-b pb-6">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
              {displayedAvatar ? (
                <Image
                  src={displayedAvatar}
                  alt={`${user.firstName} ${user.lastName}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized={displayedAvatar.startsWith("blob:")}
                />
              ) : (
                <User className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            <div className="space-y-1.5">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                <Upload className="h-4 w-4" />
                Change photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                JPG, PNG, or WebP image recommended.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  control={control}
                  name="firstName"
                  label="First name"
                />
                <FormInput
                  control={control}
                  name="lastName"
                  label="Last name"
                />
              </div>

              <FormInput
                control={control}
                name="email"
                label="Email"
                type="email"
              />

              <FormSelect
                control={control}
                name="gender"
                label="Gender"
                options={GENDERS}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <FormSelect
                  control={control}
                  name="day"
                  label="Day"
                  options={DAY_OPTIONS}
                />
                <FormSelect
                  control={control}
                  name="month"
                  label="Month"
                  options={MONTH_OPTIONS}
                />
                <FormInput
                  control={control}
                  name="year"
                  label="Year"
                  type="number"
                />
              </div>

              <FormInput
                control={control}
                name="password"
                label="New password"
                type="password"
                placeholder="Leave blank to keep current password"
                autoComplete="new-password"
              />

              <div className="pt-2">
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Save changes
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
