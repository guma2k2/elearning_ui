import { useState } from "react";
import Image from "next/image";
import { Download } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

const QR_SIZE = 280;

interface TransferQrProps {
  orderId: string;
  content: string;
}

export function TransferQr({ orderId, content }: TransferQrProps) {
  const { transfer } = useMessages();
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const imageUrl = `/api/transfer-qr/${orderId}`;

  if (hasFailed) {
    return (
      <LoadErrorAlert
        title={transfer.qrFailed}
        onRetry={() => {
          setAttempt(attempt + 1);
          setHasFailed(false);
        }}
      />
    );
  }

  return (
    <>
      {/* Always on white, or banking apps can't read it. */}
      <div className="rounded-lg border bg-white p-3">
        <Image
          src={`${imageUrl}?attempt=${attempt}`}
          alt={transfer.qrCode}
          width={QR_SIZE}
          height={QR_SIZE}
          unoptimized
          priority
          onError={() => setHasFailed(true)}
        />
      </div>
      <Button variant="outline" asChild>
        <a href={imageUrl} download={`QR-${content}.png`}>
          <Download className="h-4 w-4" aria-hidden />
          {transfer.saveQr}
        </a>
      </Button>
    </>
  );
}
