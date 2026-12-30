"use client";

import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCertificateQuery } from "@/features/admin/api/certificatesApi";
import { CertificateCard } from "@/features/admin/components/certificates/CertificateCard";
import { CertificateSearchForm } from "@/features/admin/components/certificates/CertificateSearchForm";
import { RevokeCertificateDialog } from "@/features/admin/components/certificates/RevokeCertificateDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Certificate } from "@/utils/certificateSchema";

export function CertificatesView() {
  const { admin, certificate: certificateTexts } = useMessages();
  const texts = admin.certificates;
  const [code, setCode] = useState<string | null>(null);
  const [toRevoke, setToRevoke] = useState<Certificate | null>(null);
  const { data, isError, isFetching, isLoading, refetch } =
    useCertificateQuery(code);

  const search = (newCode: string) => {
    if (newCode === code) {
      void refetch({ cancelRefetch: false });
    } else {
      setCode(newCode);
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.certificates}
        </h1>
        <p className="text-muted-foreground">{texts.intro}</p>
      </div>
      <CertificateSearchForm isSearching={isFetching} onSearch={search} />
      {isLoading && <Skeleton className="h-96 rounded-xl" />}
      {/* Also with older data, which could wrongly say "Valid". */}
      {isError && <LoadErrorAlert title={texts.loadFailed} onRetry={refetch} />}
      {data === null && !isError && (
        <Alert variant="warning" title={certificateTexts.notFoundTitle}>
          {texts.notFoundText}
        </Alert>
      )}
      {data && !isError && (
        <CertificateCard
          certificate={data}
          onRevoke={() => setToRevoke(data)}
        />
      )}
      {toRevoke && (
        <RevokeCertificateDialog
          certificate={toRevoke}
          onClose={() => setToRevoke(null)}
        />
      )}
    </div>
  );
}
