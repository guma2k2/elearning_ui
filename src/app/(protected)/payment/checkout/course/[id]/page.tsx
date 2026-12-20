import { notFound } from "next/navigation";
import { CheckoutView } from "@/features/commerce/components/CheckoutView";

type SearchParamValue = string | string[] | undefined;

interface CourseCheckoutPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, SearchParamValue>>;
}

function getSingleParam(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CourseCheckoutPage({
  params,
  searchParams,
}: CourseCheckoutPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const query = await searchParams;
  const rawDiscount = getSingleParam(query.discountPercent);
  const parsedDiscount = rawDiscount ? Number(rawDiscount) : undefined;
  const couponCode = getSingleParam(query.couponCode);

  return (
    <CheckoutView
      courseId={courseId}
      discountPercent={
        parsedDiscount !== undefined && Number.isFinite(parsedDiscount)
          ? parsedDiscount
          : undefined
      }
      couponCode={couponCode}
    />
  );
}
