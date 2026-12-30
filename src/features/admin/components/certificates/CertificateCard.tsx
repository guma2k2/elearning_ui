import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { CertificateFacts } from "@/components/certificates/CertificateFacts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Certificate } from "@/utils/certificateSchema";
import { certificateRoute } from "@/utils/constants";

interface CertificateCardProps {
  certificate: Certificate;
  onRevoke: () => void;
}

export function CertificateCard({
  certificate,
  onRevoke,
}: CertificateCardProps) {
  const texts = useMessages().admin.certificates;

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div role="status">
        <Badge variant={certificate.revoked ? "destructive" : "success"}>
          {certificate.revoked ? texts.revoked : texts.valid}
        </Badge>
      </div>
      <CertificateFacts certificate={certificate} />
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" asChild>
          <Link href={certificateRoute(certificate.code)} target="_blank">
            <ExternalLink className="h-4 w-4" aria-hidden />
            {texts.openPage}
          </Link>
        </Button>
        {!certificate.revoked && (
          <Button type="button" variant="destructive" onClick={onRevoke}>
            {texts.revoke.confirm}
          </Button>
        )}
      </div>
    </Card>
  );
}
