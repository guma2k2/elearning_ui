import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

export interface Fact {
  name: string;
  value: string;
  /** What the button copies. Without it, there is no button. */
  copy?: string;
}

export function CopyableFacts({ facts }: { facts: readonly Fact[] }) {
  const { copying } = useMessages();

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(copying.done);
    } catch {
      toast.error(copying.failed);
    }
  };

  return (
    <dl className="divide-y border-y tabular-nums">
      {facts.map(({ name, value, copy }) => (
        <div
          key={name}
          className="grid min-h-[52px] grid-cols-[minmax(0,1fr)_40px] items-center gap-x-2 py-1.5"
        >
          <dt className="text-xs text-muted-foreground">{name}</dt>
          <dd className="row-start-2 text-[15px] font-semibold [overflow-wrap:anywhere]">
            {value}
          </dd>
          {copy && (
            <dd className="col-start-2 row-span-2 row-start-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={copying.copy(name)}
                onClick={() => copyText(copy)}
              >
                <Copy className="h-[18px] w-[18px]" />
              </Button>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
