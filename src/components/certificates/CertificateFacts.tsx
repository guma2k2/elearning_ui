import { CopyableFacts } from "@/components/CopyableFacts";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Certificate } from "@/utils/certificateSchema";
import { formatCertificateDate } from "@/utils/format";

export function CertificateFacts({
  certificate,
}: {
  certificate: Certificate;
}) {
  const { certificate: texts } = useMessages();

  return (
    <CopyableFacts
      facts={[
        { name: texts.student, value: certificate.studentName },
        { name: texts.course, value: certificate.courseTitle },
        { name: texts.instructor, value: certificate.instructorName },
        {
          name: texts.issuedOn,
          value: formatCertificateDate(certificate.issuedAt),
        },
        { name: texts.code, value: certificate.code },
      ]}
    />
  );
}
