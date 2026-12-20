import { notFound } from "next/navigation";
import { InstructorProfileView } from "@/features/catalog/components/InstructorProfileView";

interface InstructorProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function InstructorProfilePage({
  params,
}: InstructorProfilePageProps) {
  const { id } = await params;
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    notFound();
  }
  return <InstructorProfileView instructorId={parsedId} />;
}
