import type { ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { useMessages } from "@/i18n/LanguageProvider";

interface RowMenuProps {
  /** Of the coupon, category, person and so on. */
  name: string;
  children: ReactNode;
}

export function RowMenu({ name, children }: RowMenuProps) {
  const label = useMessages().admin.rows.actionsFor(name);

  return (
    <div className="col-start-2 row-start-1 self-start md:col-start-auto md:row-start-auto md:self-center">
      <DropdownMenu
        label={label}
        trigger={
          <Button type="button" variant="ghost" size="icon" aria-label={label}>
            <Ellipsis className="h-[18px] w-[18px]" />
          </Button>
        }
      >
        {children}
      </DropdownMenu>
    </div>
  );
}
