import type { ReactNode } from "react";

interface CommercePageProps {
  title: string;
  children: ReactNode;
}

export function CommercePage({ title, children }: CommercePageProps) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 pt-8 text-sm sm:px-6 lg:px-8 lg:pb-[72px] lg:pt-10">
      <h1 className="text-balance text-3xl font-bold tracking-tight">
        {title}
      </h1>
      {children}
    </div>
  );
}
