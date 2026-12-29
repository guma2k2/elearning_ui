export interface PaymentRequest {
  orderId: string;
}

export interface VNPayResponse {
  code: string;
  message: string;
  paymentUrl: string;
}

export type PaymentMethod = "VNPAY" | "SEPAY";

/** Where to send the money of an order, and what to write as the note. */
export interface TransferDetails {
  bank: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  content: string;
  expiresAt: string;
}

export type PaymentReviewReason =
  | "SUSPECTED_FRAUD"
  | "REVERSED"
  | "AMOUNT_MISMATCH"
  | "NO_ANSWER";

/** A payment that an admin has to decide about. */
export interface PaymentReview {
  paymentId: string;
  orderId: string;
  studentEmail: string;
  method: PaymentMethod;
  amount: number;
  /** The total of the transfers with a wrong amount. */
  receivedAmount: number | null;
  reason: PaymentReviewReason;
  txnRef: string;
  bankTranNo: string | null;
  resultAt: string;
}

export type ReviewDecision = "ACCEPT" | "CLOSE";

export type UnmatchedTransferReason =
  | "NO_CODE"
  | "ALREADY_PAID"
  | "PROCESSING_FAILED";

/** Money that arrived and could not be used for an order. */
export interface UnmatchedTransfer {
  id: number;
  provider: PaymentMethod;
  reason: UnmatchedTransferReason;
  amount: number;
  content: string | null;
  referenceCode: string | null;
  orderId: string | null;
  paidAt: string;
}

/** Money that a student paid for courses they already had. */
export interface PaymentRefund {
  paymentId: string;
  orderId: string;
  studentEmail: string;
  method: PaymentMethod;
  amount: number;
  refundAmount: number;
  payDate: string;
  bankTranNo: string | null;
}

export type TransferDecision =
  | { decision: "ASSIGN"; orderId: string }
  | { decision: "CLOSE" };
