import type { AuthUser, UserSummary } from "@/types/auth";
import { ROLES } from "@/utils/constants";

// Students and staff are stored separately, so an id alone is not unique.
export function isSameUser(
  user: AuthUser | null,
  other: Pick<UserSummary, "id" | "role">
): boolean {
  return user?.id === other.id && user.role === other.role;
}

export function answerEndpoint(role: string): "/student-answer" | "/user-answer" {
  return role === ROLES.STUDENT ? "/student-answer" : "/user-answer";
}
