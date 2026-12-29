import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ROLES } from "@/utils/constants";
import { splitDate } from "@/utils/format";

/** Puts what the API returned into the session and into the pages that are open. */
export async function applyUpdatedUser(user: AuthUser): Promise<void> {
  await authBffClient.put("/session", user);
  useAuthStore.getState().setUser(user);
}

/** Saves settings in the account and in the session. All other values stay as they are. */
export async function saveAccountSettings(
  user: AuthUser,
  settings: Partial<Pick<AuthUser, "timezone" | "language">>
): Promise<void> {
  const { data: updatedUser } =
    user.role === ROLES.STUDENT
      ? await axiosClient.put<AuthUser>("/students/profile", {
          id: user.id,
          ...settings,
        })
      : await axiosClient.put<AuthUser>(`/admin/users/${user.id}`, {
          firstName: user.firstName,
          lastName: user.lastName,
          gender: user.gender,
          active: user.active,
          ...splitDate(user.dateOfBirth),
          ...settings,
        });
  await applyUpdatedUser(updatedUser);
}
