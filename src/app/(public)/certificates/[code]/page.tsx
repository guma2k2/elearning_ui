import type { Metadata } from "next";
import { CertificateView } from "@/features/certificates/components/CertificateView";
import { MESSAGES } from "@/i18n/messages";
import { getCertificate } from "@/lib/certificate";
import { getRequestLanguage } from "@/lib/requestLanguage";

export async function generateMetadata(): Promise<Metadata> {
  const { certificate } = MESSAGES[await getRequestLanguage()];
  return {
    title: `${certificate.title} | E-Learning`,
    robots: { index: false, follow: false },
  };
}

interface CertificatePageProps {
  params: Promise<{ code: string }>;
}

export default async function CertificatePage({
  params,
}: CertificatePageProps) {
  const { code } = await params;
  return <CertificateView result={await getCertificate(code.toUpperCase())} />;
}
