import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type {
  MonetizationStatus,
  EarningsDashboard,
  BankVerification,
  WithdrawalsData,
  CorpCoinsData,
} from "@/types/monetization";

export async function fetchMonetizationStatus(): Promise<MonetizationStatus> {
  const { data } = await apiClient.get<{ success: boolean; data: MonetizationStatus }>(
    API_ENDPOINTS.monetization.status
  );
  if (!data.success) throw new Error("Failed to load status");
  return data.data;
}

export async function fetchEarningsDashboard(): Promise<EarningsDashboard> {
  const { data } = await apiClient.get<{ success: boolean; data: EarningsDashboard }>(
    API_ENDPOINTS.monetization.earnings
  );
  if (!data.success) throw new Error("Failed to load earnings");
  return data.data;
}

export async function fetchBankVerification(): Promise<BankVerification> {
  const { data } = await apiClient.get<{ success: boolean; data: BankVerification }>(
    API_ENDPOINTS.monetization.bank
  );
  if (!data.success) throw new Error("Failed to load bank details");
  return data.data;
}

export async function submitBankVerification(payload: {
  personalInfo: Record<string, string>;
  bankInfo: Record<string, string>;
  documents: Record<string, string | undefined>;
}) {
  const { data } = await apiClient.post<{ success: boolean; message?: string }>(
    API_ENDPOINTS.monetization.bank,
    payload
  );
  if (!data.success) throw new Error(data.message ?? "Submission failed");
  return data;
}

export async function fetchWithdrawals(): Promise<WithdrawalsData> {
  const { data } = await apiClient.get<{ success: boolean; data: WithdrawalsData }>(
    API_ENDPOINTS.monetization.withdrawals
  );
  if (!data.success) throw new Error("Failed to load withdrawals");
  return data.data;
}

export async function requestWithdrawal(amountPaise: number) {
  const { data } = await apiClient.post<{
    success: boolean;
    message?: string;
  }>(API_ENDPOINTS.monetization.withdrawals, { amountPaise });
  if (!data.success) throw new Error(data.message ?? "Withdrawal failed");
  return data;
}

export async function fetchCorpCoins(): Promise<CorpCoinsData> {
  const { data } = await apiClient.get<{ success: boolean; data: CorpCoinsData }>(
    API_ENDPOINTS.monetization.corpCoins
  );
  if (!data.success) throw new Error("Failed to load CorpCoins");
  return data.data;
}

export async function redeemCorpCoins(coins: number) {
  const { data } = await apiClient.post<{
    success: boolean;
    message?: string;
    data?: unknown;
  }>(API_ENDPOINTS.monetization.corpCoins, {
    action: "redeem-money",
    coins,
  });
  if (!data.success) throw new Error(data.message ?? "Redeem failed");
  return data;
}

export async function fetchPlatformSettings(): Promise<{ platformFeePercent: number }> {
  const { data } = await apiClient.get<{
    success: boolean;
    data: { platformFeePercent: number };
  }>(API_ENDPOINTS.platform.settings);
  if (!data.success) throw new Error("Failed to load platform settings");
  return data.data;
}
