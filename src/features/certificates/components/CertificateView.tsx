"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2, Printer } from "lucide-react";
import { CopyableFacts } from "@/components/CopyableFacts";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CertificateSheet } from "@/features/certificates/components/CertificateSheet";
import { useCopyText } from "@/hooks/useCopyText";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CertificateResult } from "@/lib/certificate";
import type { Certificate } from "@/utils/certificateSchema";
import { certificateRoute } from "@/utils/constants";
import { formatCertificateDate } from "@/utils/format";

export function CertificateView({ result }: { result: CertificateResult }) {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-12 pt-8 text-sm sm:px-6 lg:px-8 print:max-w-none print:p-0">
      <CertificateResultContent result={result} />
    </div>
  );
}

function CertificateResultContent({ result }: { result: CertificateResult }) {
  const { certificate: texts } = useMessages();

  if (result.status !== "found") {
    return (
      <>
        <PageTitle />
        {result.status === "failed" ? (
          <LoadFailed />
        ) : (
          <Alert variant="warning" title={texts.notFoundTitle}>
            {texts.notFoundText}
          </Alert>
        )}
      </>
    );
  }
  return result.certificate.revoked ? (
    <RevokedCertificate certificate={result.certificate} />
  ) : (
    <ValidCertificate certificate={result.certificate} />
  );
}

function PageTitle() {
  const { certificate: texts } = useMessages();

  return (
    <h1 className="text-balance text-3xl font-bold tracking-tight">
      {texts.title}
    </h1>
  );
}

function LoadFailed() {
  const { certificate: texts } = useMessages();
  const router = useRouter();
  const [isLoading, startLoading] = useTransition();

  return isLoading ? (
    <Skeleton className="h-20 rounded-lg" />
  ) : (
    <LoadErrorAlert
      title={texts.loadFailed}
      onRetry={() => startLoading(() => router.refresh())}
    />
  );
}

function RevokedCertificate({ certificate }: { certificate: Certificate }) {
  const { certificate: texts } = useMessages();

  return (
    <>
      <Alert variant="destructive" title={texts.revokedTitle}>
        {texts.revokedText}
      </Alert>
      <PageTitle />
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
      <div>
        <CopyLinkButton code={certificate.code} />
      </div>
    </>
  );
}

function ValidCertificate({ certificate }: { certificate: Certificate }) {
  const { certificate: texts } = useMessages();

  return (
    <>
      <div className="space-y-4 print:hidden">
        <Alert variant="success" title={texts.validTitle}>
          {texts.validText}
        </Alert>
        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden />
            {texts.print}
          </Button>
          <CopyLinkButton code={certificate.code} />
        </div>
      </div>
      <CertificateSheet certificate={certificate} />
    </>
  );
}

function CopyLinkButton({ code }: { code: string }) {
  const { certificate: texts } = useMessages();
  const copyText = useCopyText();

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() =>
        copyText(`${window.location.origin}${certificateRoute(code)}`)
      }
    >
      <Link2 className="h-4 w-4" aria-hidden />
      {texts.copyLink}
    </Button>
  );
}
