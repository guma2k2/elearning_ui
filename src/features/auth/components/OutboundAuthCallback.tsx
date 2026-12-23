"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOutboundAuthMutation } from "@/features/auth/api/authApi";
import { ROUTES, type SocialProvider } from "@/utils/constants";

interface OutboundAuthCallbackProps {
  registrationId: SocialProvider;
  code?: string;
  state?: string;
}

export function OutboundAuthCallback({
  registrationId,
  code,
  state,
}: OutboundAuthCallbackProps) {
  const router = useRouter();
  const outboundMutation = useOutboundAuthMutation();
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    if (!code || !state) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    outboundMutation.mutate({ code, state, registrationId });
  }, [code, outboundMutation, registrationId, router, state]);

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
