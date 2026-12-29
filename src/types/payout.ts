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
