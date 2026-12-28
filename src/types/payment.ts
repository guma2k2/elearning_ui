export interface PaymentRequest {
  orderId: string;
  bankCode?: string;
}

export interface VNPayResponse {
  code: string;
  message: string;
  paymentUrl: string;
}
