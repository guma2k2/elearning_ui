import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyPanelProps {
  icon: LucideIcon;
  title: string;
  text?: string;
  children?: ReactNode;
}

export function EmptyPanel({
  icon: Icon,
  title,
  text,
  children,
}: EmptyPanelProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input px-4 py-14 text-center">
      <Icon className="h-8 w-8 text-muted-foreground" />
      <h2 className="text-lg font-semibold">{title}</h2>
      {text && <p className="mb-2 text-muted-foreground">{text}</p>}
      {children}
    </div>
  );
}
