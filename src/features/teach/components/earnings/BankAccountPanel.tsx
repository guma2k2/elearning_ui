import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useBankAccountQuery } from "@/features/teach/api/earningsApi";
import { BankAccountDialog } from "@/features/teach/components/earnings/BankAccountDialog";
import { EarningsPanel } from "@/features/teach/components/earnings/EarningsPanel";
import { useMessages } from "@/i18n/LanguageProvider";

const FACTS = ["bankName", "accountNumber", "accountName"] as const;

export function BankAccountPanel() {
  const { account: texts } = useMessages().earnings;
  const query = useBankAccountQuery();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <EarningsPanel
      title={texts.title}
      query={query}
      loadFailed={texts.loadFailed}
      action={
        query.data && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={texts.changeLabel}
            onClick={() => setIsEditing(true)}
          >
            {texts.change}
          </Button>
        )
      }
    >
      {(account) => (
        <>
          {account ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2">
              {FACTS.map((fact) => (
                <div key={fact} className="contents">
                  <dt className="text-muted-foreground">{texts[fact]}</dt>
                  <dd className="font-medium [overflow-wrap:anywhere]">
                    {account[fact]}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <p className="flex items-start gap-2 text-warning-subtle-foreground">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {texts.missing}
              </p>
              <Button
                type="button"
                className="self-start"
                onClick={() => setIsEditing(true)}
              >
                {texts.add}
              </Button>
            </>
          )}
          {isEditing && (
            <BankAccountDialog
              account={account}
              onClose={() => setIsEditing(false)}
            />
          )}
        </>
      )}
    </EarningsPanel>
  );
}
