import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  useDownloadReportMutation,
  type SalesReport,
} from "@/features/teach/api/statisticsApi";
import type { SalesPeriod } from "@/features/teach/salesPeriod";
import { useMessages } from "@/i18n/LanguageProvider";

interface ReportButtonProps {
  report: SalesReport;
  period: SalesPeriod;
  /** Off without a sale. */
  hasSales: boolean;
}

export function ReportButton({ report, period, hasSales }: ReportButtonProps) {
  const { sales } = useMessages();
  const downloadMutation = useDownloadReportMutation(report);
  const Icon = downloadMutation.isPending ? Loader2 : Download;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={sales.downloadNames[report]}
      disabled={!hasSales || downloadMutation.isPending}
      onClick={() => downloadMutation.mutate(period)}
    >
      <Icon
        className={
          downloadMutation.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"
        }
      />
      Excel
    </Button>
  );
}
