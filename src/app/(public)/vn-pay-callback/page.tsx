import { VnPayCallbackView } from "@/features/commerce/components/VnPayCallbackView";

type SearchParamValue = string | string[] | undefined;

interface VnPayCallbackPageProps {
  searchParams: Promise<Record<string, SearchParamValue>>;
}

function getParam(value: SearchParamValue): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function VnPayCallbackPage({
  searchParams,
}: VnPayCallbackPageProps) {
  const params = await searchParams;
  const payment = {
    amount: getParam(params.vnp_Amount),
    bankCode: getParam(params.vnp_BankCode),
    bankTranNo: getParam(params.vnp_BankTranNo),
    cartType: getParam(params.vnp_CardType),
    payDate: getParam(params.vnp_PayDate),
    orderId: getParam(params.vnp_OrderInfo),
  };
  const responseCode = getParam(params.vnp_ResponseCode);

  return <VnPayCallbackView payment={payment} responseCode={responseCode} />;
}
