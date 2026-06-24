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
  needsSignup?: boolean;
  profile?: GoogleSignupProfile;
  error?: string;
}

export interface GoogleSignupProfile {
  email: string;
  name: string;
  picture?: string;
}

export interface GoogleSignupPayload {
  name: string;
  email: string;
  picture?: string;
  accountType: AccountType;
  userId: string;
  referralCode?: string;
}

export interface PendingSignup extends SignupPayload {
  referredBy?: string;
}
