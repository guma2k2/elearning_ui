import { QRCodeSVG } from "qrcode.react";
import { useHasMounted } from "@/hooks/useHasMounted";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Certificate } from "@/utils/certificateSchema";
import { cn } from "@/utils/cn";
import { certificateRoute } from "@/utils/constants";
import { formatCertificateDate } from "@/utils/format";

// Only while the certificate is on the page, so other pages print as before.
const PRINT_STYLES = `
@page { size: A4 landscape; margin: 0; }
@media print {
  body > div > header, body > div > footer, [data-sonner-toaster] { display: none; }
}`;

/** Longer titles would not fit on the printed page in large letters. */
const LONG_TITLE_LENGTH = 90;

export function CertificateSheet({
  certificate,
}: {
  certificate: Certificate;
}) {
  const { certificate: texts } = useMessages();
  const { code, studentName, courseTitle, instructorName, issuedAt } =
    certificate;
  // Only the browser knows the address under which people reach the website.
  const address = useHasMounted()
    ? `${window.location.origin}${certificateRoute(code)}`
    : null;
  const addressStart = address?.slice(0, -code.length);

  return (
    <>
      <style>{PRINT_STYLES}</style>
      <article className="border bg-card p-2 shadow-sm sm:p-4 print:h-[209mm] print:w-[297mm] print:border-0 print:p-[8mm] print:shadow-none">
        <div className="flex h-full flex-col items-center justify-between gap-8 border-4 border-double border-primary px-4 py-8 text-center sm:px-12 sm:py-10">
          <div className="space-y-3">
            <p className="text-lg font-bold tracking-tight text-primary">
              E-Learning
            </p>
            <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              {texts.title}
            </h1>
          </div>

          <div className="w-full space-y-3">
            <p className="text-muted-foreground">{texts.awardedTo}</p>
            <p className="text-3xl font-semibold [overflow-wrap:anywhere] sm:text-4xl">
              {studentName}
            </p>
            <p className="text-muted-foreground">{texts.finished}</p>
            <p
              className={cn(
                "text-balance font-semibold [overflow-wrap:anywhere]",
                courseTitle.length > LONG_TITLE_LENGTH
                  ? "text-lg"
                  : "text-xl sm:text-2xl"
              )}
            >
              {courseTitle}
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-6 border-t pt-6 sm:flex-row sm:justify-between sm:text-left">
            <dl className="space-y-1.5">
              <SheetFact name={texts.instructor} value={instructorName} />
              <SheetFact
                name={texts.issuedOn}
                value={formatCertificateDate(issuedAt)}
              />
              <SheetFact name={texts.code} value={code} />
            </dl>
            {address && (
              <div className="flex flex-col items-center gap-3 sm:flex-row-reverse sm:text-right">
                <QRCodeSVG
                  value={address}
                  title={texts.qrCode}
                  size={104}
                  marginSize={2}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  className="shrink-0"
                />
                <p className="max-w-64 text-xs [overflow-wrap:anywhere]">
                  <span className="block text-muted-foreground">
                    {texts.checkAt}
                  </span>
                  {addressStart}
                  <wbr />
                  <span className="inline-block">{code}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </article>
    </>
  );
}

function SheetFact({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="font-medium [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}
