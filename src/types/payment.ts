export interface PaymentCallbackPost {
  amount: string;
  bankCode: string;
  bankTranNo: string;
  cartType: string;
  payDate: string;
  orderId: string;
}

export interface PaymentRequest {
  amount: number;
  bankCode: string;
  orderId: number;
}

export interface VNPayResponse {
  code: string;
  message: string;
  paymentUrl: string;
}
