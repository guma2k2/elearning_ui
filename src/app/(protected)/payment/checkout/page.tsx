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
  const rawDiscount = getSingleParam(params.discountPercent);
  const parsedDiscount = rawDiscount ? Number(rawDiscount) : undefined;
  const couponCode = getSingleParam(params.couponCode);

  return (
    <CheckoutView
      discountPercent={
        parsedDiscount !== undefined && Number.isFinite(parsedDiscount)
          ? parsedDiscount
          : undefined
      }
      couponCode={couponCode}
    />
  );
}
