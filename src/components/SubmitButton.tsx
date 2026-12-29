import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface SubmitButtonProps {
  isPending: boolean;
  disabled?: boolean;
  children: ReactNode;
}

export function SubmitButton({
  isPending,
  disabled = false,
  children,
}: SubmitButtonProps) {
  return (
    <Button type="submit" size="lg" disabled={isPending || disabled}>
      {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Button>
  );
}
