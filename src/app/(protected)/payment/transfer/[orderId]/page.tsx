import { z } from "zod";
import { OrderMissing } from "@/features/commerce/components/PaymentResult";
import { TransferView } from "@/features/commerce/components/TransferView";

interface TransferPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function TransferPage({ params }: TransferPageProps) {
  const { orderId } = await params;
  return z.uuid().safeParse(orderId).success ? (
    <TransferView orderId={orderId} />
  ) : (
    <OrderMissing />
  );
}
