import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormCheckbox, FormInput, FormSelect } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { FileUpload } from "@/components/ui/FileUpload";
import { useSaveAdminUserMutation } from "@/features/admin/api/adminApi";
import {
  createAdminUserSchema,
  type AdminUserFormValues,
} from "@/features/admin/schemas/adminSchemas";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useAuthStore } from "@/store/authStore";
import type { AdminUser } from "@/types/admin";
import { GENDERS, ROLES, USER_ROLE_OPTIONS } from "@/utils/constants";
import { splitDate } from "@/utils/format";
import { IMAGE_HINT, IMAGE_TYPES, MAX_IMAGE_MB } from "@/utils/media";
import { describePasswordPolicy } from "@/utils/passwordPolicy";
import { isSameUser } from "@/utils/user";

interface UserDialogProps {
  /** Null when creating a user. */
  user: AdminUser | null;
  onClose: () => void;
}

export function UserDialog({ user, onClose }: UserDialogProps) {
  const currentUser = useAuthStore((state) => state.user);
  const isOwnAccount = user !== null && isSameUser(currentUser, user);
  const saveMutation = useSaveAdminUserMutation();
  const { data: passwordPolicy } = usePasswordPolicyQuery();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string>();

  const { control, handleSubmit } = useForm<AdminUserFormValues>({
    resolver: zodResolver(createAdminUserSchema(passwordPolicy, user === null)),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      email: user?.email ?? "",
      gender: user?.gender === "FEMALE" ? "FEMALE" : "MALE",
      role: user?.role ?? ROLES.INSTRUCTOR,
      active: user?.active ?? true,
      dateOfBirth: user?.dateOfBirth ?? "",
      password: "",
    },
  });

  const onSave = ({
    dateOfBirth,
    email,
    password,
    role,
    ...details
  }: AdminUserFormValues) =>
    saveMutation.mutate(
      {
        id: user?.id,
        avatarFile,
        payload: {
          ...details,
          ...splitDate(dateOfBirth),
          ...(!isOwnAccount && { email, password }),
          ...(!user && { role }),
        },
      },
      { onSuccess: onClose }
    );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{user ? "Edit user" : "Create user"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSave)} noValidate>
        <FieldGroup className="gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput control={control} name="firstName" label="First name" />
            <FormInput control={control} name="lastName" label="Last name" />
          </div>
          {!isOwnAccount && (
            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              control={control}
              name="gender"
              label="Gender"
              options={GENDERS}
            />
            {!user && (
              <FormSelect
                control={control}
                name="role"
                label="Role"
                options={USER_ROLE_OPTIONS}
              />
            )}
          </div>
          <FormInput
            control={control}
            name="dateOfBirth"
            label="Date of birth"
            type="date"
          />
          {!isOwnAccount && (
            <>
              <FormInput
                control={control}
                name="password"
                label={user ? "New password (optional)" : "Password"}
                description={describePasswordPolicy(passwordPolicy)}
                type="password"
                autoComplete="new-password"
              />
              <FormCheckbox
                control={control}
                name="active"
                label="Account active"
              />
            </>
          )}
          <FileUpload
            label="Avatar (optional)"
            hint={IMAGE_HINT}
            accept={IMAGE_TYPES}
            maxSizeMb={MAX_IMAGE_MB}
            file={avatarFile}
            onFileChange={(file) => {
              setAvatarFile(file);
              setAvatarError(undefined);
            }}
            onReject={setAvatarError}
            error={avatarError}
          />
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Save
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
