"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOutboundAuthMutation } from "@/features/auth/api/authApi";
import { ROUTES } from "@/utils/constants";

interface OutboundAuthCallbackProps {
  code?: string;
}

export function OutboundAuthCallback({ code }: OutboundAuthCallbackProps) {
  const router = useRouter();
  const outboundMutation = useOutboundAuthMutation();
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    if (!code) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    outboundMutation.mutate(code);
  }, [code, outboundMutation, router]);

  return (
    <Card className="w-full max-w-md" aria-busy="true" aria-label="Completing sign in">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <Skeleton className="h-12 w-12 rounded-full" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="mt-2 h-10 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}
