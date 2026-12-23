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
}

export interface UserSummary {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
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

export interface ForgotPasswordRequest {
  email: string;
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
