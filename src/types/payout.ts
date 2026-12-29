export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface PayoutBalance {
  unpaidAmount: number;
  /** The part of the unpaid amount that is from finished months. */
  payableAmount: number;
}

/** What one sold course gave its instructor. */
export interface Earning {
  courseTitle: string;
  finalPrice: number;
  /** The share at the time of the sale. */
  instructorPercent: number;
  amount: number;
  earnedAt: string;
  paid: boolean;
}

export interface Payout {
  /** "yyyy-MM" */
  month: string;
  amount: number;
  reference: string;
  paidAt: string;
  accountNumber: string;
}

/** All unpaid earnings of an instructor until the end of a month. */
export interface DuePayout {
  instructorId: number;
  fullName: string;
  email: string;
  amount: number;
  earningCount: number;
  account: BankAccount | null;
}

export interface PaidPayout {
  id: number;
  fullName: string;
  email: string;
  /** "yyyy-MM" */
  month: string;
  amount: number;
  reference: string;
  paidAt: string;
  /** As it was when the payout was marked. */
  account: BankAccount;
}
