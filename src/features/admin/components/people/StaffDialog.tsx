import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  FormDateTimeInput,
  FormInput,
  FormSelect,
} from "@/components/Form";
import { FormPasswordInput } from "@/components/FormPasswordInput";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveStaffMutation } from "@/features/admin/api/peopleApi";
import {
  createStaffSchema,
  type StaffFormValues,
} from "@/features/admin/schemas/staffSchema";
import { usePasswordPolicyQuery } from "@/hooks/usePasswordPolicyQuery";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminUser } from "@/types/admin";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { ROLES } from "@/utils/constants";
import { splitDate } from "@/utils/format";
import { getToday } from "@/utils/settingsSchemas";

interface StaffDialogProps {
  /** Without one, the dialog creates a new account. */
  user?: AdminUser;
  onClose: () => void;
}

export function StaffDialog({ user, onClose }: StaffDialogProps) {
  const messages = useMessages();
  const { admin, apiErrors, auth, common, password: passwordTexts } = messages;
  const { settings, teach } = messages;
  const texts = admin.staff;
  const { mutate, error, isPending } = useSaveStaffMutation(user?.id);
  const submitOnce = useSubmitOnce(isPending);
  const { data: policy, refetch: refetchPolicy } = usePasswordPolicyQuery();

  const { control, handleSubmit, setError } = useForm<StaffFormValues>({
    resolver: zodResolver(createStaffSchema(messages, policy, !user)),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      email: user?.email ?? "",
      role: user?.role ?? ROLES.INSTRUCTOR,
      gender: user ? user.gender || undefined : "FEMALE",
      dateOfBirth: user?.dateOfBirth ?? "",
      password: "",
    },
  });

  const getFieldError = (reason: unknown) => {
    switch (getApiErrorCode(reason)) {
      case API_ERROR_CODES.USER_EMAIL_DUPLICATED:
        return { field: "email", message: auth.emailTaken } as const;
      case API_ERROR_CODES.PASSWORD_POLICY_VIOLATED:
        return { field: "password", message: passwordTexts.refused } as const;
    }
  };

  const onSubmit = (values: StaffFormValues) => {
    const { firstName, lastName, email, role, gender, dateOfBirth, password } =
      values;
    submitOnce(() =>
      mutate(
        {
          firstName,
          lastName,
          gender,
          ...splitDate(dateOfBirth),
          // Left out, the API keeps the saved one.
          ...(email !== user?.email && { email }),
          ...(password && { password }),
          ...(!user && { role }),
        },
        {
          onSuccess: () => {
            const name = `${firstName} ${lastName}`;
            toast.success((user ? texts.saved : texts.created)(name));
            onClose();
          },
          onError: (reason) => {
            const fieldError = getFieldError(reason);
            if (!fieldError) return;
            const { field, message } = fieldError;
            setError(field, { message }, { shouldFocus: true });
            if (field === "password") void refetchPolicy();
          },
        }
      )
    );
  };

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>
          {user
            ? texts.editTitle(`${user.firstName} ${user.lastName}`)
            : texts.new}
        </DialogTitle>
        <DialogDescription>
          {user
            ? texts.editText(
                user.role === ROLES.ADMIN ? admin.role : teach.role
              )
            : texts.newText}
        </DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 text-sm"
      >
        <FieldGroup className="gap-5">
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormInput
              control={control}
              name="firstName"
              label={auth.firstName}
              maxLength={20}
              autoComplete="off"
            />
            <FormInput
              control={control}
              name="lastName"
              label={auth.lastName}
              maxLength={20}
              autoComplete="off"
            />
          </div>
          <FormInput
            control={control}
            name="email"
            label={auth.email}
            type="email"
            maxLength={50}
            autoComplete="off"
          />
          {!user && (
            <FormSelect
              control={control}
              name="role"
              label={admin.people.role}
              description={texts.roleHint}
              options={[
                { value: ROLES.INSTRUCTOR, label: teach.role },
                { value: ROLES.ADMIN, label: admin.role },
              ]}
            />
          )}
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormSelect
              control={control}
              name="gender"
              label={settings.gender}
              placeholder={
                user?.gender === "" ? settings.genders.notSpecified : undefined
              }
              options={[
                { value: "FEMALE", label: settings.genders.FEMALE },
                { value: "MALE", label: settings.genders.MALE },
              ]}
            />
            <FormDateTimeInput
              control={control}
              name="dateOfBirth"
              label={settings.dateOfBirth}
              min="1900-01-01"
              max={getToday()}
              autoComplete="off"
            />
          </div>
          <FormPasswordInput
            control={control}
            name="password"
            label={user ? texts.newPassword : auth.password}
            autoComplete="new-password"
            policy={policy}
          />
        </FieldGroup>

        {error && !getFieldError(error) && (
          <Alert
            variant="destructive"
            title={getApiErrorMessage(error, common.saveFailed, apiErrors)}
          />
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={close}
            disabled={isPending}
          >
            {common.cancel}
          </Button>
          <SubmitButton isPending={isPending}>
            {user ? settings.saveChanges : texts.create}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
