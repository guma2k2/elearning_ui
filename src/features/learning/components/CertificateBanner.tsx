import { CertificateButton } from "@/components/certificates/CertificateButton";
import { useMessages } from "@/i18n/LanguageProvider";
import type { LearningCourseItem } from "@/types/cart";

export function CertificateBanner({ item }: { item: LearningCourseItem }) {
  const { getCertificate: texts } = useMessages();
  const { certificateStatus } = item;

  if (certificateStatus !== "READY" && certificateStatus !== "ISSUED") {
    return null;
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-success-subtle p-4 text-sm">
        <p
          role="status"
          className="min-w-0 font-medium text-success-subtle-foreground"
        >
          {certificateStatus === "READY" ? texts.readyTitle : texts.issuedTitle}
        </p>
        <CertificateButton item={item} />
      </div>
    </div>
  );
}
