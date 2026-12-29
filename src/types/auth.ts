import type { Language } from "@/i18n/language";
import type { Role, SocialProvider } from "@/utils/constants";

export type UserRole = Role | (string & {});

export interface AuthUser {
  id: number;
  photoUrl: string;
  email: string;
  firstName: string;
  active: boolean;
  lastName: string;
  gender: "" | "MALE" | "FEMALE";
  role: UserRole;
  dateOfBirth: string;
  /** An IANA name, or null until it is saved for the account. */
  timezone: string | null;
  language: Language;
}

export interface UserSummary {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo: string;
  role: UserRole;
}

/** The API's answer to a login and to a student's password or email change. */
export type LoginResponse =
  | { mfaRequired: false; token: string; user: AuthUser }
  | { mfaRequired: true; challengeId: string };

/** What the browser gets of it. Without a user, the sign-in still needs a code. */
export interface SignInResult {
  user: AuthUser | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface OutboundAuthRequest {
  code: string;
  state: string;
  registrationId: SocialProvider;
}

export interface ProfileUpdate {
  firstName: string;
  lastName: string;
  /** The API keeps the saved values when these are left out. */
  gender?: "MALE" | "FEMALE";
  day?: number;
  month?: number;
  year?: number;
  photoFile: File | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdatePasswordRequest {
  email: string;
  password: string;
}

export type VerifyType = "register" | "forgot";

export interface VerifyRequest {
  verificationCode: string;
  email: string;
  type: VerifyType;
}

export interface SessionResponse {
  authenticated: boolean;
  user: AuthUser | null;
}
