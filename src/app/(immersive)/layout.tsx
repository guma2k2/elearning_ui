import type { ReactNode } from "react";

interface ImmersiveLayoutProps {
  children: ReactNode;
}

export default function ImmersiveLayout({ children }: ImmersiveLayoutProps) {
  return <div className="min-h-screen bg-background">{children}</div>;
}
