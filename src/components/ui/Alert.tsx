import type { ReactNode } from "react";
import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";

type AlertVariant = "info" | "success" | "warning" | "destructive";

const ALERT_STYLES: Record<
  AlertVariant,
  { icon: LucideIcon; frame: string; iconColor: string }
> = {
  info: {
    icon: Info,
    frame: "bg-muted text-foreground",
    iconColor: "text-foreground",
  },
  success: {
    icon: CircleCheck,
    frame: "bg-success-subtle text-success-subtle-foreground",
    iconColor: "text-success",
  },
  warning: {
    icon: TriangleAlert,
    frame: "bg-warning-subtle text-warning-subtle-foreground",
    iconColor: "text-warning",
  },
  destructive: {
    icon: CircleAlert,
    frame: "bg-destructive-subtle text-destructive-subtle-foreground",
    iconColor: "text-destructive",
  },
};

export interface AlertProps {
  variant?: AlertVariant;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  action,
  className,
}: AlertProps) {
  const { icon: Icon, frame, iconColor } = ALERT_STYLES[variant];

  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-start gap-3 rounded-lg p-4 text-sm",
        frame,
        className
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconColor)} aria-hidden />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium">{title}</p>
        {children && <div>{children}</div>}
      </div>
      {action}
    </div>
  );
}
