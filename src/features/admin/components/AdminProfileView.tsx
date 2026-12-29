"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, User } from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { FormInput, FormSelect } from "@/components/Form";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import {
  useChangeOwnPasswordMutation,
  useUpdateAdminProfileMutation,
} from "@/features/admin/api/adminApi";
import { ChangeOwnEmailCard } from "@/features/admin/components/ChangeOwnEmailCard";
import {
  adminProfileSchema,
  type AdminProfileFormValues,
} from "@/features/admin/schemas/adminSchemas";
import { useAuthStore } from "@/store/authStore";
import { GENDERS } from "@/utils/constants";
import { splitDate } from "@/utils/format";

export function AdminProfileView() {
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const updateMutation = useUpdateAdminProfileMutation();
  const changePasswordMutation = useChangeOwnPasswordMutation();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<AdminProfileFormValues>({
    resolver: zodResolver(adminProfileSchema),
    values: user
      ? {
          firstName: user.firstName,
          lastName: user.lastName,
          gender: user.gender === "FEMALE" ? "FEMALE" : "MALE",
          dateOfBirth: user.dateOfBirth,
        }
      : {
          firstName: "",
          lastName: "",
          gender: "MALE",
          dateOfBirth: "",
        },
  });

  if (!isHydrated || !user) {
    return (
      <FormCardSkeleton fields={4} showAvatar className="max-w-2xl" />
    );
  }

  const displayedAvatar = previewUrl || user.photoUrl;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = (values: AdminProfileFormValues) => {
    updateMutation.mutate({
      id: user.id,
      avatarFile,
      payload: {
        firstName: values.firstName,
        lastName: values.lastName,
        gender: values.gender,
        active: user.active,
        ...splitDate(values.dateOfBirth),
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Admin profile</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 border-b pb-5">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
              {displayedAvatar ? (
                <Image
                  src={displayedAvatar}
                  alt={user.firstName}
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized={displayedAvatar.startsWith("blob:")}
                />
              ) : (
                <User className="h-8 w-8 text-muted-foreground" />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
              <Upload className="h-4 w-4" />
              Change photo
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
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
              <FormSelect
                control={control}
                name="gender"
                label="Gender"
                options={GENDERS}
              />
              <FormInput
                control={control}
                name="dateOfBirth"
                label="Date of birth"
                type="date"
              />
              <div>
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

      <ChangeOwnEmailCard currentEmail={user.email} />
      <ChangePasswordCard mutation={changePasswordMutation} />
    </div>
  );
}
