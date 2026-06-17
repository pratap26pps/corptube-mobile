export interface MonetizationStatus {
  isEligible: boolean;
  profileCompletionPercent?: number;
  platformFeePercent?: number;
  minWithdrawalPaise?: number;
  canWithdraw?: boolean;
  requirements?: Record<string, boolean>;
  locks?: {
    earningsDashboard?: boolean;
    withdrawals?: boolean;
    bankVerification?: boolean;
  };
  earnings?: EarningsSummary;
}

export interface EarningsSummary {
  grossRevenuePaise?: number;
  platformFeePaise?: number;
  netEarningsPaise?: number;
  availableBalancePaise?: number;
  pendingEarningsPaise?: number;
  withdrawnPaise?: number;
  bySource?: Record<string, number>;
}

export interface EarningsDashboard {
  summary: EarningsSummary;
  history: EarningsHistoryItem[];
  platformFeePercent?: number;
}

export interface EarningsHistoryItem {
  _id: string;
  source?: string;
  grossPaise?: number;
  netPaise?: number;
  description?: string;
  createdAt: string;
}

export interface BankVerification {
  bank?: {
    status?: string;
    personalInfo?: Record<string, string>;
    bankInfo?: Record<string, string>;
    rejectionReason?: string;
  };
}

export interface WithdrawalItem {
  _id: string;
  amountPaise: number;
  status: string;
  createdAt: string;
  paidAt?: string;
  rejectionReason?: string;
}

export interface WithdrawalsData {
  locked?: boolean;
  canWithdraw?: boolean;
  minWithdrawalPaise?: number;
  availableBalancePaise?: number;
  history: WithdrawalItem[];
}

export interface CorpCoinsData {
  totalCoins: number;
  totalEarnedCoins?: number;
  settings?: {
    enabled?: boolean;
    minCoinsToRedeem?: number;
    rupeesPerCoin?: number;
    paisePerCoin?: number;
    redeemOptions?: Record<string, boolean>;
  };
  transactions?: CorpCoinTransaction[];
  claims?: CorpCoinClaim[];
  redeemCatalog?: {
    gifts?: RedeemCatalogItem[];
    tshirts?: RedeemCatalogItem[];
  };
}

export interface CorpCoinTransaction {
  _id: string;
  type: string;
  coins: number;
  createdAt: string;
  description?: string;
}

export interface CorpCoinClaim {
  _id: string;
  itemName?: string;
  type?: string;
  status?: string;
  coinsSpent?: number;
  createdAt: string;
}

export interface RedeemCatalogItem {
  id: string;
  name: string;
  description?: string;
  coinsCost: number;
  sizes?: string[];
}
