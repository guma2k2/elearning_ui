import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { useRevokeCertificateMutation } from "@/features/admin/api/certificatesApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Certificate } from "@/utils/certificateSchema";

interface RevokeCertificateDialogProps {
  certificate: Certificate;
  onClose: () => void;
}

export function RevokeCertificateDialog({
  certificate,
  onClose,
}: RevokeCertificateDialogProps) {
  const { admin, apiErrors } = useMessages();
  const { mutate, error, isPending } =
    useRevokeCertificateMutation(certificate);
  const submitOnce = useSubmitOnce(isPending);
  const texts = admin.certificates.revoke;

  return (
    <ReasonDialog
      title={texts.title}
      description={texts.text(certificate.studentName, certificate.courseTitle)}
      submitLabel={texts.confirm}
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, texts.noAnswer, apiErrors) : undefined
      }
      onSubmit={(reason) =>
        submitOnce(() =>
          mutate(reason, {
            onSuccess: () => {
              toast.success(texts.done);
              onClose();
            },
          }),
        )
      }
      onClose={onClose}
    />
  );
}
