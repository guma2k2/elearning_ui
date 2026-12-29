import { notFound } from "next/navigation";
import { CheckoutView } from "@/features/commerce/components/CheckoutView";

interface CourseCheckoutPageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseCheckoutPage({
  params,
}: CourseCheckoutPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  return <CheckoutView courseId={courseId} />;
}
