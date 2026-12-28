import { CheckoutView } from "@/features/commerce/components/CheckoutView";

type SearchParamValue = string | string[] | undefined;

interface CheckoutPageProps {
  searchParams: Promise<Record<string, SearchParamValue>>;
}

function getSingleParam(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const params = await searchParams;
  const couponCode = getSingleParam(params.couponCode);

  return (
    <CheckoutView
      couponCode={couponCode}
    />
  );
}
