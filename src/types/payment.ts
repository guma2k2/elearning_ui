export interface PaymentRequest {
  orderId: number;
  bankCode?: string;
}

export interface VNPayResponse {
  code: string;
  message: string;
  paymentUrl: string;
}
