import type { NextRequest } from "next/server";
import { z } from "zod";
import { forwardTokenChange } from "@/lib/tokenChange";

const emailBodySchema = z.object({
  currentEmailCode: z.string().min(1),
  newEmailCode: z.string().min(1),
});

export async function PUT(request: NextRequest) {
  return forwardTokenChange(request, "/students/email", emailBodySchema);
}
