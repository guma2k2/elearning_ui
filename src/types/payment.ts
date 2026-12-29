export interface PaymentRequest {
  orderId: string;
}

export interface VNPayResponse {
  code: string;
  message: string;
  paymentUrl: string;
}
