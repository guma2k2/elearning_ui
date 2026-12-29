import { Copy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type { TwoStepSetup } from "@/types/twoStep";

/** The form before it had the focus. Without this, the keyboard starts again at the top. */
function focusHeading(heading: HTMLHeadingElement | null) {
  heading?.focus();
}

export function TwoStepKey({ setup }: { setup: TwoStepSetup }) {
  const { twoStep } = useMessages();

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(setup.secret);
      toast.success(twoStep.keyCopied);
    } catch {
      toast.error(twoStep.copyFailed);
    }
  };

  return (
    <>
      <div className="space-y-1">
        <h4
          ref={focusHeading}
          tabIndex={-1}
          className="font-semibold focus:outline-none"
        >
          {twoStep.addToApp}
        </h4>
        <p className="text-muted-foreground">{twoStep.scan}</p>
      </div>
      <QRCodeSVG
        value={setup.otpauthUri}
        title={twoStep.qrCode}
        size={192}
        marginSize={4}
        bgColor="#ffffff"
        fgColor="#000000"
        className="rounded-lg border"
      />
      <a
        href={setup.otpauthUri}
        className="self-start font-medium text-primary hover:underline"
      >
        {twoStep.openInApp}
      </a>
      <div className="space-y-1">
        <p className="text-muted-foreground">{twoStep.typeKey}</p>
        <div className="flex items-center gap-2">
          <code className="min-w-0 break-words text-[13px]">
            {setup.secret.replace(/(.{4})(?=.)/g, "$1 ")}
          </code>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={copyKey}
          >
            <Copy className="h-4 w-4" aria-hidden />
            {twoStep.copyKey}
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground">{twoStep.oldEntry}</p>
    </>
  );
}
