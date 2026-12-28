import type { NextRequest } from "next/server";
import { z } from "zod";
import { forwardTokenChange } from "@/lib/tokenChange";

const passwordBodySchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(1),
});

export async function PUT(request: NextRequest) {
  return forwardTokenChange(request, "/students/password", passwordBodySchema);
}
