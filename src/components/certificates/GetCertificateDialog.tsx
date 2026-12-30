import Link from "next/link";
import { Loader2 } from "lucide-react";
import { CopyableFacts } from "@/components/CopyableFacts";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useIssueCertificateMutation } from "@/hooks/useIssueCertificateMutation";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { CourseListItem } from "@/types/course";
import { ROUTES } from "@/utils/constants";

interface GetCertificateDialogProps {
  course: CourseListItem;
  onClose: (isRefused: boolean) => void;
}

/** The name can't be corrected later, so the student sees it before. */
export function GetCertificateDialog({
  course,
  onClose,
}: GetCertificateDialogProps) {
  const { apiErrors, common, getCertificate: texts } = useMessages();
  const user = useAuthStore((state) => state.user);
  const { mutate, error, isPending, isSuccess } = useIssueCertificateMutation();
  const submitOnce = useSubmitOnce(isPending);
  // Stays busy until the certificate opens.
  const isBusy = isPending || isSuccess;
  // Accounts from another sign-in service can lack one.
  const hasName = Boolean(user?.firstName && user.lastName);

  const close = () => !isBusy && onClose(error !== null);

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{texts.get}</DialogTitle>
        <DialogDescription>
          {hasName ? texts.checkName : texts.nameMissing}
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 text-sm">
        {user && hasName && (
          <>
            <CopyableFacts
              facts={[
                {
                  name: texts.name,
                  value: `${user.firstName} ${user.lastName}`,
                },
                { name: texts.course, value: course.title },
              ]}
            />
            <Link
              href={ROUTES.PROFILE}
              className="inline-block font-medium text-primary hover:underline"
            >
              {texts.changeName}
            </Link>
          </>
        )}
        {error && (
          <Alert
            variant="destructive"
            title={getApiErrorMessage(error, texts.noAnswer, apiErrors)}
          />
        )}
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={close}
        >
          {common.cancel}
        </Button>
        {hasName ? (
          <Button
            type="button"
            disabled={isBusy}
            onClick={() => submitOnce(() => mutate(course.id))}
          >
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
            {texts.confirm}
          </Button>
        ) : (
          <Button asChild>
            <Link href={ROUTES.PROFILE}>{texts.addName}</Link>
          </Button>
        )}
      </DialogFooter>
    </Dialog>
  );
}
