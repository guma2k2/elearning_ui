import { toast } from "sonner";
import { useMessages } from "@/i18n/LanguageProvider";

export function useCopyText() {
  const { copying } = useMessages();

  return async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(copying.done);
    } catch {
      toast.error(copying.failed);
    }
  };
}
