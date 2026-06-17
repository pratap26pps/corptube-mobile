import type { AccountType } from "@/constants";
import type { AuthUser } from "./api";

export interface SignupPayload {
  fullName: string;
  email: string;
  userId: string;
  password: string;
  accountType: AccountType;
  referredBy?: string;
  code?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: AuthUser;
  token?: string;
}

export interface PendingSignup extends SignupPayload {
  referredBy?: string;
}
